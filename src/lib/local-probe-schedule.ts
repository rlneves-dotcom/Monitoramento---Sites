import type { LocalProbeSchedule, Site } from "@prisma/client";
import { prisma } from "@/lib/db";
import {
  isLocalProbeSite,
  recordLocalProbeObservation,
} from "@/lib/health";
import { requireMembership } from "@/lib/org";

export const LOCAL_PROBE_CADENCE_MS = 5 * 60 * 1000;

export const SCHEDULE_STATUS = {
  ENABLED: "ENABLED",
  PAUSED: "PAUSED",
} as const;

export type ScheduleStatus =
  (typeof SCHEDULE_STATUS)[keyof typeof SCHEDULE_STATUS];

export const MICROCOPY_SCHEDULE = {
  title: "Agendamento local (5 min)",
  hint: "Somente o probe 127.0.0.1 deste ambiente — sem cobertura externa ou SLA.",
  enable: "Ativar cadência",
  pause: "Pausar",
  paused: "Pausado",
  enabled: "Ativo",
  last: "Última observação",
  next: "Próxima observação",
  never: "—",
  tick: "Avaliar agora (se devido)",
  error: "Última falha operacional",
  tz: "America/Sao_Paulo",
} as const;

export type Clock = () => Date;

export function defaultClock(): Date {
  return new Date();
}

export function isWithinCadenceWindow(
  lastObservedAt: Date | null | undefined,
  now: Date,
  cadenceMs: number = LOCAL_PROBE_CADENCE_MS,
): boolean {
  if (!lastObservedAt) return false;
  return now.getTime() - lastObservedAt.getTime() < cadenceMs;
}

export function isScheduleDue(
  schedule: Pick<LocalProbeSchedule, "status" | "lastObservedAt" | "nextDueAt">,
  now: Date,
  cadenceMs: number = LOCAL_PROBE_CADENCE_MS,
): boolean {
  if (schedule.status !== SCHEDULE_STATUS.ENABLED) return false;
  if (isWithinCadenceWindow(schedule.lastObservedAt, now, cadenceMs)) {
    return false;
  }
  if (schedule.nextDueAt && schedule.nextDueAt.getTime() > now.getTime()) {
    return false;
  }
  return true;
}

export function computeNextDueAt(
  from: Date,
  cadenceMs: number = LOCAL_PROBE_CADENCE_MS,
): Date {
  return new Date(from.getTime() + cadenceMs);
}

export async function getOrCreateLocalProbeSchedule(
  userId: string,
  organizationId: string,
  siteId: string,
): Promise<LocalProbeSchedule> {
  await requireMembership(userId, organizationId);
  const site = await prisma.site.findFirst({
    where: { id: siteId, organizationId },
  });
  if (!site) throw new Error("SITE_NOT_FOUND");
  if (!isLocalProbeSite(site)) throw new Error("NOT_LOCAL_PROBE_SITE");

  const existing = await prisma.localProbeSchedule.findUnique({
    where: { siteId },
  });
  if (existing) return existing;

  return prisma.localProbeSchedule.create({
    data: {
      siteId,
      organizationId,
      status: SCHEDULE_STATUS.PAUSED,
    },
  });
}

export async function setLocalProbeScheduleStatus(
  userId: string,
  organizationId: string,
  siteId: string,
  status: ScheduleStatus,
  clock: Clock = defaultClock,
): Promise<LocalProbeSchedule> {
  const schedule = await getOrCreateLocalProbeSchedule(
    userId,
    organizationId,
    siteId,
  );
  const now = clock();
  const data: {
    status: string;
    updatedByUserId: string;
    nextDueAt?: Date | null;
    lastErrorCode?: null;
    enabledAt?: Date;
  } = {
    status,
    updatedByUserId: userId,
  };
  if (status === SCHEDULE_STATUS.ENABLED) {
    data.nextDueAt = schedule.lastObservedAt
      ? computeNextDueAt(schedule.lastObservedAt)
      : now;
    data.lastErrorCode = null;
    data.enabledAt = now;
  }
  return prisma.localProbeSchedule.update({
    where: { id: schedule.id },
    data,
  });
}

export type TickResult =
  | { outcome: "PAUSED" }
  | { outcome: "DEDUPED"; schedule: LocalProbeSchedule }
  | { outcome: "OBSERVED"; schedule: LocalProbeSchedule }
  | { outcome: "ERROR"; schedule: LocalProbeSchedule; code: string };

/**
 * Avalia um site: se devido, executa probe LOCAL e atualiza horários.
 * Dedupe concorrente via updateMany na janela de cadência.
 */
export async function tickLocalProbeSchedule(
  userId: string,
  organizationId: string,
  siteId: string,
  options?: {
    clock?: Clock;
    fetchImpl?: import("@/lib/local-probe").ProbeFetch;
    cadenceMs?: number;
  },
): Promise<TickResult> {
  const clock = options?.clock ?? defaultClock;
  const cadenceMs = options?.cadenceMs ?? LOCAL_PROBE_CADENCE_MS;
  const now = clock();

  await requireMembership(userId, organizationId);
  const site = await prisma.site.findFirst({
    where: { id: siteId, organizationId },
  });
  if (!site) throw new Error("SITE_NOT_FOUND");
  if (!isLocalProbeSite(site)) throw new Error("NOT_LOCAL_PROBE_SITE");

  let schedule = await getOrCreateLocalProbeSchedule(
    userId,
    organizationId,
    siteId,
  );

  if (schedule.status !== SCHEDULE_STATUS.ENABLED) {
    return { outcome: "PAUSED" };
  }

  if (!isScheduleDue(schedule, now, cadenceMs)) {
    return { outcome: "DEDUPED", schedule };
  }

  const historyExpectedAt =
    schedule.nextDueAt ??
    (schedule.enabledAt
      ? new Date(schedule.enabledAt.getTime() + cadenceMs)
      : now);

  const claimed = await prisma.localProbeSchedule.updateMany({
    where: {
      id: schedule.id,
      status: SCHEDULE_STATUS.ENABLED,
      OR: [
        { lastObservedAt: null },
        {
          lastObservedAt: {
            lte: new Date(now.getTime() - cadenceMs),
          },
        },
      ],
    },
    data: {
      lastObservedAt: now,
      nextDueAt: computeNextDueAt(now, cadenceMs),
      lastErrorCode: null,
      updatedByUserId: userId,
    },
  });

  if (claimed.count === 0) {
    schedule = await prisma.localProbeSchedule.findUniqueOrThrow({
      where: { id: schedule.id },
    });
    return { outcome: "DEDUPED", schedule };
  }

  try {
    await recordLocalProbeObservation(userId, organizationId, siteId, {
      fetchImpl: options?.fetchImpl,
    });
    schedule = await prisma.localProbeSchedule.findUniqueOrThrow({
      where: { id: schedule.id },
    });
    // Histórico sintético (SPRINT-020) — atraso da agenda ≠ incidente
    const { evaluateObservationSignal, recordScheduleHistorySignal } =
      await import("@/lib/schedule-task-history");
    await recordScheduleHistorySignal(
      organizationId,
      siteId,
      evaluateObservationSignal({
        expectedAt: historyExpectedAt,
        observedAt: now,
        periodMs: cadenceMs,
        taskId: schedule.id,
      }),
    );
    return { outcome: "OBSERVED", schedule };
  } catch (err) {
    const code = err instanceof Error ? err.message : "PROBE_FAILED";
    schedule = await prisma.localProbeSchedule.update({
      where: { id: schedule.id },
      data: {
        lastErrorCode: code.slice(0, 80),
        updatedByUserId: userId,
      },
    });
    return { outcome: "ERROR", schedule, code: schedule.lastErrorCode ?? code };
  }
}

export function formatScheduleInstant(d: Date | null | undefined): string {
  if (!d) return MICROCOPY_SCHEDULE.never;
  return d.toLocaleString("pt-BR", { timeZone: MICROCOPY_SCHEDULE.tz });
}

export type ScheduleView = {
  schedule: LocalProbeSchedule;
  site: Pick<Site, "id" | "name" | "hostnameNormalized">;
};
