import type { LocalProbeSchedule, LocalScheduleTaskSignal } from "@prisma/client";
import { prisma } from "@/lib/db";
import {
  LOCAL_PROBE_CADENCE_MS,
  SCHEDULE_STATUS,
  type Clock,
  defaultClock,
  getOrCreateLocalProbeSchedule,
} from "@/lib/local-probe-schedule";
import { isLocalProbeSite } from "@/lib/health";
import { requireMembership } from "@/lib/org";

export const SCHEDULE_HISTORY_RETENTION_MS = 7 * 24 * 60 * 60 * 1000;
export const SCHEDULE_HISTORY_MAX_PER_TASK = 2016;
export const SCHEDULE_HISTORY_PERIOD_MS = LOCAL_PROBE_CADENCE_MS;

export const SCHEDULE_HISTORY_RESULT = {
  NO_HISTORY: "NO_HISTORY",
  ON_TIME: "ON_TIME",
  LATE: "LATE",
} as const;

export type ScheduleHistoryResult =
  (typeof SCHEDULE_HISTORY_RESULT)[keyof typeof SCHEDULE_HISTORY_RESULT];

export const MICROCOPY_SCHEDULE_HISTORY = {
  title: "Histórico da agenda local",
  hint: "Sinais sintéticos da cadência de 5 min — sem executor externo ou SLA.",
  status: "Condição de prazo",
  lastExecution: "Última execução registrada",
  expected: "Prazo de referência",
  evaluate: "Avaliar histórico",
  noHistory: "Sem histórico",
  onTime: "No prazo",
  late: "Em atraso",
  noIncident:
    "Ausência de histórico ou atraso da agenda local não geram incidente.",
  never: "—",
  tz: "America/Sao_Paulo",
  recent: "Sinais recentes",
} as const;

export type ScheduleHistorySnapshot = {
  result: ScheduleHistoryResult;
  reason: string;
  expectedAt: Date;
  observedAt: Date | null;
  periodMs: number;
  taskId: string;
};

/**
 * Primeiro prazo = ativação + periodMs.
 * Igualdade (observedAt === expectedAt / now === expectedAt) conta no prazo.
 */
export function firstExpectedAt(
  enabledAt: Date,
  periodMs: number = SCHEDULE_HISTORY_PERIOD_MS,
): Date {
  return new Date(enabledAt.getTime() + periodMs);
}

export function isLateInstant(at: Date, expectedAt: Date): boolean {
  return at.getTime() > expectedAt.getTime();
}

/**
 * Avaliador puro — sem I/O, sem incidente.
 */
export function evaluateScheduleHistoryStatus(input: {
  status: string;
  enabledAt: Date | null | undefined;
  lastObservedAt: Date | null | undefined;
  nextDueAt: Date | null | undefined;
  now: Date;
  periodMs?: number;
  taskId: string;
}): ScheduleHistorySnapshot | null {
  const periodMs = input.periodMs ?? SCHEDULE_HISTORY_PERIOD_MS;
  if (input.status !== SCHEDULE_STATUS.ENABLED || !input.enabledAt) {
    return null;
  }

  const firstDue = firstExpectedAt(input.enabledAt, periodMs);

  if (!input.lastObservedAt) {
    if (!isLateInstant(input.now, firstDue)) {
      return {
        result: SCHEDULE_HISTORY_RESULT.NO_HISTORY,
        reason: "awaiting_first_deadline",
        expectedAt: firstDue,
        observedAt: null,
        periodMs,
        taskId: input.taskId,
      };
    }
    return {
      result: SCHEDULE_HISTORY_RESULT.LATE,
      reason: "first_deadline_missed_no_observation",
      expectedAt: firstDue,
      observedAt: null,
      periodMs,
      taskId: input.taskId,
    };
  }

  const pendingExpected =
    input.nextDueAt ??
    new Date(input.lastObservedAt.getTime() + periodMs);

  // Prazo que cobria a última execução: o anterior ao pending
  const lastCycleExpected = new Date(pendingExpected.getTime() - periodMs);
  const lastWasLate = isLateInstant(input.lastObservedAt, lastCycleExpected);

  if (isLateInstant(input.now, pendingExpected) || lastWasLate) {
    return {
      result: SCHEDULE_HISTORY_RESULT.LATE,
      reason: isLateInstant(input.now, pendingExpected)
        ? "pending_deadline_overdue"
        : "last_execution_late",
      expectedAt: isLateInstant(input.now, pendingExpected)
        ? pendingExpected
        : lastCycleExpected,
      observedAt: input.lastObservedAt,
      periodMs,
      taskId: input.taskId,
    };
  }

  return {
    result: SCHEDULE_HISTORY_RESULT.ON_TIME,
    reason: "execution_within_deadline",
    expectedAt: lastCycleExpected,
    observedAt: input.lastObservedAt,
    periodMs,
    taskId: input.taskId,
  };
}

/** Snapshot ao registrar observação (tick). */
export function evaluateObservationSignal(input: {
  expectedAt: Date;
  observedAt: Date;
  periodMs?: number;
  taskId: string;
}): ScheduleHistorySnapshot {
  const periodMs = input.periodMs ?? SCHEDULE_HISTORY_PERIOD_MS;
  const late = isLateInstant(input.observedAt, input.expectedAt);
  return {
    result: late
      ? SCHEDULE_HISTORY_RESULT.LATE
      : SCHEDULE_HISTORY_RESULT.ON_TIME,
    reason: late ? "observation_after_deadline" : "observation_on_time",
    expectedAt: input.expectedAt,
    observedAt: input.observedAt,
    periodMs,
    taskId: input.taskId,
  };
}

export function historyStatusLabel(result: string): string {
  switch (result) {
    case SCHEDULE_HISTORY_RESULT.NO_HISTORY:
      return MICROCOPY_SCHEDULE_HISTORY.noHistory;
    case SCHEDULE_HISTORY_RESULT.ON_TIME:
      return MICROCOPY_SCHEDULE_HISTORY.onTime;
    case SCHEDULE_HISTORY_RESULT.LATE:
      return MICROCOPY_SCHEDULE_HISTORY.late;
    default:
      return result;
  }
}

export function formatHistoryInstant(d: Date | null | undefined): string {
  if (!d) return MICROCOPY_SCHEDULE_HISTORY.never;
  return d.toLocaleString("pt-BR", {
    timeZone: MICROCOPY_SCHEDULE_HISTORY.tz,
  });
}

export async function applyScheduleHistoryRetention(
  organizationId: string,
  siteId: string,
  taskId: string,
  now: Date = defaultClock(),
): Promise<void> {
  const cutoff = new Date(now.getTime() - SCHEDULE_HISTORY_RETENTION_MS);
  await prisma.localScheduleTaskSignal.deleteMany({
    where: {
      organizationId,
      siteId,
      taskId,
      recordedAt: { lt: cutoff },
    },
  });

  const keep = await prisma.localScheduleTaskSignal.findMany({
    where: { organizationId, siteId, taskId },
    orderBy: { recordedAt: "desc" },
    take: SCHEDULE_HISTORY_MAX_PER_TASK,
    select: { id: true },
  });
  if (keep.length >= SCHEDULE_HISTORY_MAX_PER_TASK) {
    const keepIds = keep.map((r) => r.id);
    await prisma.localScheduleTaskSignal.deleteMany({
      where: {
        organizationId,
        siteId,
        taskId,
        id: { notIn: keepIds },
      },
    });
  }
}

export async function recordScheduleHistorySignal(
  organizationId: string,
  siteId: string,
  snapshot: ScheduleHistorySnapshot,
): Promise<LocalScheduleTaskSignal> {
  const row = await prisma.localScheduleTaskSignal.create({
    data: {
      organizationId,
      siteId,
      taskId: snapshot.taskId,
      expectedAt: snapshot.expectedAt,
      observedAt: snapshot.observedAt,
      result: snapshot.result,
      periodMs: snapshot.periodMs,
      reason: snapshot.reason,
      source: "SYNTHETIC",
    },
  });
  await applyScheduleHistoryRetention(
    organizationId,
    siteId,
    snapshot.taskId,
  );
  return row;
}

export async function evaluateAndRecordScheduleHistory(
  userId: string,
  organizationId: string,
  siteId: string,
  clock: Clock = defaultClock,
): Promise<{
  schedule: LocalProbeSchedule;
  snapshot: ScheduleHistorySnapshot | null;
  signal: LocalScheduleTaskSignal | null;
}> {
  await requireMembership(userId, organizationId);
  const site = await prisma.site.findFirst({
    where: { id: siteId, organizationId },
  });
  if (!site) throw new Error("SITE_NOT_FOUND");
  if (!isLocalProbeSite(site)) throw new Error("NOT_LOCAL_PROBE_SITE");

  const schedule = await getOrCreateLocalProbeSchedule(
    userId,
    organizationId,
    siteId,
  );
  const now = clock();
  const snapshot = evaluateScheduleHistoryStatus({
    status: schedule.status,
    enabledAt: schedule.enabledAt,
    lastObservedAt: schedule.lastObservedAt,
    nextDueAt: schedule.nextDueAt,
    now,
    taskId: schedule.id,
  });

  if (!snapshot) {
    return { schedule, snapshot: null, signal: null };
  }

  const signal = await recordScheduleHistorySignal(
    organizationId,
    siteId,
    snapshot,
  );
  return { schedule, snapshot, signal };
}

export async function listScheduleHistorySignals(
  userId: string,
  organizationId: string,
  siteId: string,
  limit = 20,
): Promise<LocalScheduleTaskSignal[]> {
  await requireMembership(userId, organizationId);
  const site = await prisma.site.findFirst({
    where: { id: siteId, organizationId },
    select: { id: true },
  });
  if (!site) throw new Error("SITE_NOT_FOUND");

  const cutoff = new Date(Date.now() - SCHEDULE_HISTORY_RETENTION_MS);
  return prisma.localScheduleTaskSignal.findMany({
    where: {
      organizationId,
      siteId,
      recordedAt: { gte: cutoff },
    },
    orderBy: { recordedAt: "desc" },
    take: Math.min(limit, SCHEDULE_HISTORY_MAX_PER_TASK),
  });
}

export async function getLatestScheduleHistoryView(
  userId: string,
  organizationId: string,
  siteId: string,
  clock: Clock = defaultClock,
): Promise<{
  schedule: LocalProbeSchedule | null;
  live: ScheduleHistorySnapshot | null;
  signals: LocalScheduleTaskSignal[];
}> {
  await requireMembership(userId, organizationId);
  const site = await prisma.site.findFirst({
    where: { id: siteId, organizationId },
  });
  if (!site || !isLocalProbeSite(site)) {
    return { schedule: null, live: null, signals: [] };
  }

  const schedule = await getOrCreateLocalProbeSchedule(
    userId,
    organizationId,
    siteId,
  );
  const live = evaluateScheduleHistoryStatus({
    status: schedule.status,
    enabledAt: schedule.enabledAt,
    lastObservedAt: schedule.lastObservedAt,
    nextDueAt: schedule.nextDueAt,
    now: clock(),
    taskId: schedule.id,
  });
  const signals = await listScheduleHistorySignals(
    userId,
    organizationId,
    siteId,
  );
  return { schedule, live, signals };
}
