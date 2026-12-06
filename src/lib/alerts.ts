import type { Prisma } from "@prisma/client";
import { prisma } from "@/lib/db";
import { requireMembership } from "@/lib/org";

export const ALERT_KIND = {
  INCIDENT_CONFIRMED: "INCIDENT_CONFIRMED",
  INCIDENT_RECOVERED: "INCIDENT_RECOVERED",
} as const;

export type AlertKind = (typeof ALERT_KIND)[keyof typeof ALERT_KIND];

export const ALERT_READ_RETENTION_DAYS = 90;

/** Janela fixa SPRINT-036 — não se estende ao agrupar. */
export const ALERT_DEDUPE_WINDOW_MS = 60 * 60 * 1000;

export const MICROCOPY_ALERTS = {
  syntheticBadge: "Dados sintéticos (local)",
  channelNote: "Somente avisos internos neste ambiente — sem e-mail/SMS.",
  empty: "Nenhum aviso.",
  confirmed: "Incidente confirmado",
  recovered: "Incidente recuperado",
  markedRead: "Aviso marcado como lido.",
  prefsSaved: "Preferências salvas.",
  groupedTitle: "Ocorrências agrupadas",
  groupedHint:
    "Ocorrências repetidas neste incidente antes de completar 60 minutos desde o último aviso ficam agrupadas aqui.",
  siteFilterLabel: "Filtrar por site",
  siteFilterAll: "Todos os sites",
  siteFilterApply: "Aplicar",
  siteFilterClear: "Limpar filtro de site",
  unreadZero: "Nenhum aviso não lido",
  unreadUnavailable: "Contagem de avisos indisponível",
  prefsHistoryTitle: "Histórico de preferências",
  prefsHistoryHint:
    "Alterações salvas nesta organização. Consulta local — não altera preferências atuais.",
  prefsHistoryEmpty: "Nenhuma alteração registrada ainda.",
  prefsHistoryMore: "Há alterações mais antigas além desta página.",
  prefsKeyConfirmed: "Avisar incidentes confirmados",
  prefsKeyRecovered: "Avisar recuperações",
  falsePositiveLabel: "Falso positivo",
  markFalsePositive: "Marcar como falso positivo",
  markedFalsePositive: "Aviso marcado como falso positivo.",
} as const;

export const ALERT_PREF_KEY = {
  notifyConfirmed: "notifyConfirmed",
  notifyRecovered: "notifyRecovered",
} as const;

export type AlertPrefKey =
  (typeof ALERT_PREF_KEY)[keyof typeof ALERT_PREF_KEY];

export const ALERT_PREF_HISTORY_PAGE_SIZE = 50;
export const ALERT_PREF_HISTORY_TZ = "America/Sao_Paulo";

export type AlertPrefSnapshot = {
  notifyConfirmed: boolean;
  notifyRecovered: boolean;
};

export type AlertPrefDiff = {
  preferenceKey: AlertPrefKey;
  previousValue: boolean;
  newValue: boolean;
};

/** Diff efetivo: uma entrada por chave que mudou. */
export function diffAlertPreferenceChanges(
  previous: AlertPrefSnapshot,
  next: AlertPrefSnapshot,
): AlertPrefDiff[] {
  const out: AlertPrefDiff[] = [];
  if (previous.notifyConfirmed !== next.notifyConfirmed) {
    out.push({
      preferenceKey: ALERT_PREF_KEY.notifyConfirmed,
      previousValue: previous.notifyConfirmed,
      newValue: next.notifyConfirmed,
    });
  }
  if (previous.notifyRecovered !== next.notifyRecovered) {
    out.push({
      preferenceKey: ALERT_PREF_KEY.notifyRecovered,
      previousValue: previous.notifyRecovered,
      newValue: next.notifyRecovered,
    });
  }
  return out;
}

export function alertPrefKeyLabel(key: string): string {
  if (key === ALERT_PREF_KEY.notifyConfirmed) {
    return MICROCOPY_ALERTS.prefsKeyConfirmed;
  }
  if (key === ALERT_PREF_KEY.notifyRecovered) {
    return MICROCOPY_ALERTS.prefsKeyRecovered;
  }
  return key;
}

export function formatAlertPrefHistoryAt(at: Date): string {
  return `${at.toLocaleString("pt-BR", {
    timeZone: ALERT_PREF_HISTORY_TZ,
    dateStyle: "short",
    timeStyle: "medium",
  })} (${ALERT_PREF_HISTORY_TZ})`;
}

export function formatAlertPrefBool(value: boolean): string {
  return value ? "ativado" : "desativado";
}

export function unreadBadgeAriaLabel(count: number): string {
  return count === 1 ? "1 aviso não lido" : `${count} avisos não lidos`;
}

export type UnreadAlertsView =
  | { status: "OK"; count: number }
  | { status: "UNAVAILABLE" };

export const UNREAD_BADGE_CAP = 99;

/** Formata contagem para badge; 99+ opcional além do limite. */
export function formatUnreadBadgeCount(count: number): string {
  if (count > UNREAD_BADGE_CAP) return `${UNREAD_BADGE_CAP}+`;
  return String(count);
}

export type AlertReadFilter = "all" | "unread" | "read";

export type AlertSiteScope =
  | { kind: "all" }
  | { kind: "site"; siteId: string }
  | { kind: "empty" };

/**
 * Resolve filtro de site sem vazar existência fora do escopo.
 * siteId ausente → all; id no escopo → site; demais → empty (mesmo empty state).
 */
export function resolveAlertSiteScope(
  requestedSiteId: string | null | undefined,
  sitesInScope: { id: string }[],
): AlertSiteScope {
  const raw = String(requestedSiteId ?? "").trim();
  if (!raw) return { kind: "all" };
  if (sitesInScope.some((s) => s.id === raw)) {
    return { kind: "site", siteId: raw };
  }
  return { kind: "empty" };
}

/** Monta href da caixa preservando filtro de leitura e site. */
export function buildAvisosHref(
  organizationId: string,
  options?: {
    filtro?: AlertReadFilter;
    siteId?: string | null;
  },
): string {
  const params = new URLSearchParams();
  const filtro = options?.filtro;
  if (filtro === "unread" || filtro === "read") {
    params.set("filtro", filtro);
  }
  const siteId = String(options?.siteId ?? "").trim();
  if (siteId) params.set("siteId", siteId);
  const qs = params.toString();
  return qs
    ? `/org/${organizationId}/avisos?${qs}`
    : `/org/${organizationId}/avisos`;
}

export function alertDedupeKey(incidentId: string, kind: AlertKind): string {
  return `${incidentId}|${kind}`;
}

export function alertKindLabel(kind: string): string {
  if (kind === ALERT_KIND.INCIDENT_CONFIRMED) return MICROCOPY_ALERTS.confirmed;
  if (kind === ALERT_KIND.INCIDENT_RECOVERED) return MICROCOPY_ALERTS.recovered;
  return kind;
}

/**
 * Dentro da janela se now < windowStartedAt + 60min.
 * No instante exato do limite (>=) a janela já expirou → novo aviso.
 */
export function isWithinAlertWindow(
  windowStartedAt: Date,
  now: Date,
  windowMs: number = ALERT_DEDUPE_WINDOW_MS,
): boolean {
  return now.getTime() < windowStartedAt.getTime() + windowMs;
}

type Tx = Prisma.TransactionClient;

async function preferenceAllows(
  tx: Tx,
  organizationId: string,
  userId: string,
  kind: AlertKind,
): Promise<boolean> {
  const pref = await tx.alertPreference.findUnique({
    where: {
      organizationId_userId: { organizationId, userId },
    },
  });
  if (!pref) return true;
  if (kind === ALERT_KIND.INCIDENT_CONFIRMED) return pref.notifyConfirmed;
  return pref.notifyRecovered;
}

/**
 * Emite avisos com janela de 60 min por incidentId|kind.
 * Dentro da janela: agrupa no aviso da janela (groupedCount++) sem estender.
 * No limite ou depois: novo aviso e nova janela. Fim da janela sozinho não emite.
 */
export async function emitInternalAlertsForIncident(
  tx: Tx,
  params: {
    organizationId: string;
    siteId: string;
    incidentId: string;
    kind: AlertKind;
    /** SYNTHETIC (default) | LOCAL */
    source?: string;
    now?: Date;
  },
): Promise<number> {
  const {
    organizationId,
    siteId,
    incidentId,
    kind,
    source = "SYNTHETIC",
    now = new Date(),
  } = params;
  const dedupeKey = alertDedupeKey(incidentId, kind);
  const members = await tx.membership.findMany({
    where: { organizationId },
    select: { userId: true },
  });

  let created = 0;
  for (const m of members) {
    const allowed = await preferenceAllows(tx, organizationId, m.userId, kind);
    if (!allowed) continue;

    const emission = await tx.alertEmission.findUnique({
      where: { userId_dedupeKey: { userId: m.userId, dedupeKey } },
    });

    if (emission && isWithinAlertWindow(emission.windowStartedAt, now)) {
      const latest = await tx.internalAlert.findFirst({
        where: {
          userId: m.userId,
          dedupeKey,
          createdAt: { gte: emission.windowStartedAt },
        },
        orderBy: [{ createdAt: "desc" }, { id: "desc" }],
      });
      if (latest) {
        await tx.internalAlert.update({
          where: { id: latest.id },
          data: { groupedCount: { increment: 1 } },
        });
      } else {
        // Aviso da janela foi purgado — recria sem estender a janela
        await tx.internalAlert.create({
          data: {
            organizationId,
            siteId,
            incidentId,
            userId: m.userId,
            kind,
            dedupeKey,
            source,
            groupedCount: 1,
            createdAt: now,
          },
        });
        created += 1;
      }
      continue;
    }

    if (emission) {
      await tx.alertEmission.update({
        where: { id: emission.id },
        data: { windowStartedAt: now },
      });
    } else {
      await tx.alertEmission.create({
        data: {
          organizationId,
          userId: m.userId,
          dedupeKey,
          windowStartedAt: now,
        },
      });
    }

    await tx.internalAlert.create({
      data: {
        organizationId,
        siteId,
        incidentId,
        userId: m.userId,
        kind,
        dedupeKey,
        source,
        groupedCount: 1,
        createdAt: now,
      },
    });
    created += 1;
  }
  return created;
}

/** Remove avisos lidos com mais de 90 dias (não remove controle de janela). */
export async function purgeExpiredReadAlerts(
  organizationId: string,
  userId: string,
  now = new Date(),
): Promise<number> {
  const cutoff = new Date(
    now.getTime() - ALERT_READ_RETENTION_DAYS * 24 * 60 * 60 * 1000,
  );
  const res = await prisma.internalAlert.deleteMany({
    where: {
      organizationId,
      userId,
      readAt: { not: null, lt: cutoff },
    },
  });
  return res.count;
}

/**
 * Contagem de não lidos do usuário na org ativa.
 * OK + count, ou UNAVAILABLE se membership/consulta falhar.
 */
export async function countUnreadAlerts(
  userId: string,
  organizationId: string,
): Promise<UnreadAlertsView> {
  try {
    await requireMembership(userId, organizationId);
    await purgeExpiredReadAlerts(organizationId, userId);
    const count = await prisma.internalAlert.count({
      where: { organizationId, userId, readAt: null },
    });
    return { status: "OK", count };
  } catch {
    return { status: "UNAVAILABLE" };
  }
}

export async function listAlertsForUser(
  userId: string,
  organizationId: string,
  filter: AlertReadFilter = "all",
  options?: { siteId?: string | null },
) {
  await requireMembership(userId, organizationId);
  await purgeExpiredReadAlerts(organizationId, userId);

  const requested = String(options?.siteId ?? "").trim();
  if (requested) {
    const site = await prisma.site.findFirst({
      where: { id: requested, organizationId },
      select: { id: true },
    });
    if (!site) {
      // Fora do escopo / inexistente: mesmo empty, sem metadados.
      return [];
    }
  }

  const where: Prisma.InternalAlertWhereInput = {
    organizationId,
    userId,
  };
  if (filter === "unread") where.readAt = null;
  if (filter === "read") where.readAt = { not: null };
  if (requested) where.siteId = requested;

  return prisma.internalAlert.findMany({
    where,
    orderBy: [{ createdAt: "desc" }, { id: "desc" }],
  });
}

export async function markAlertRead(
  userId: string,
  organizationId: string,
  alertId: string,
) {
  await requireMembership(userId, organizationId);
  const alert = await prisma.internalAlert.findFirst({
    where: { id: alertId, organizationId, userId },
  });
  if (!alert) throw new Error("ALERT_NOT_FOUND");
  if (alert.readAt) return alert;
  return prisma.internalAlert.update({
    where: { id: alert.id },
    data: { readAt: new Date() },
  });
}

/**
 * Marca falso positivo no próprio InternalAlert.
 * Membership + ownership (userId). Idempotente: preserva o horário original.
 * Não altera readAt / emissão / preferências.
 */
export async function markAlertFalsePositive(
  userId: string,
  organizationId: string,
  alertId: string,
  now = new Date(),
) {
  await requireMembership(userId, organizationId);
  const alert = await prisma.internalAlert.findFirst({
    where: { id: alertId, organizationId, userId },
  });
  if (!alert) throw new Error("ALERT_NOT_FOUND");
  if (alert.falsePositiveAt) return alert;

  await prisma.internalAlert.updateMany({
    where: {
      id: alert.id,
      organizationId,
      userId,
      falsePositiveAt: null,
    },
    data: { falsePositiveAt: now },
  });

  const refreshed = await prisma.internalAlert.findFirst({
    where: { id: alert.id, organizationId, userId },
  });
  if (!refreshed) throw new Error("ALERT_NOT_FOUND");
  return refreshed;
}

export function isAlertFalsePositive(alert: {
  falsePositiveAt: Date | null;
}): boolean {
  return alert.falsePositiveAt != null;
}

export async function getAlertPreferences(
  userId: string,
  organizationId: string,
) {
  await requireMembership(userId, organizationId);
  const pref = await prisma.alertPreference.findUnique({
    where: { organizationId_userId: { organizationId, userId } },
  });
  return {
    notifyConfirmed: pref?.notifyConfirmed ?? true,
    notifyRecovered: pref?.notifyRecovered ?? true,
  };
}

export async function setAlertPreferences(
  userId: string,
  organizationId: string,
  input: { notifyConfirmed: boolean; notifyRecovered: boolean },
) {
  await requireMembership(userId, organizationId);

  return prisma.$transaction(async (tx) => {
    const existing = await tx.alertPreference.findUnique({
      where: { organizationId_userId: { organizationId, userId } },
    });
    const previous: AlertPrefSnapshot = {
      notifyConfirmed: existing?.notifyConfirmed ?? true,
      notifyRecovered: existing?.notifyRecovered ?? true,
    };
    const next: AlertPrefSnapshot = {
      notifyConfirmed: input.notifyConfirmed,
      notifyRecovered: input.notifyRecovered,
    };
    const diffs = diffAlertPreferenceChanges(previous, next);

    const pref = await tx.alertPreference.upsert({
      where: { organizationId_userId: { organizationId, userId } },
      create: {
        organizationId,
        userId,
        notifyConfirmed: next.notifyConfirmed,
        notifyRecovered: next.notifyRecovered,
      },
      update: {
        notifyConfirmed: next.notifyConfirmed,
        notifyRecovered: next.notifyRecovered,
      },
    });

    if (diffs.length > 0) {
      await tx.alertPreferenceChange.createMany({
        data: diffs.map((d) => ({
          organizationId,
          userId,
          preferenceKey: d.preferenceKey,
          previousValue: d.previousValue,
          newValue: d.newValue,
        })),
      });
    }

    return { pref, changesRecorded: diffs.length };
  });
}

export type AlertPreferenceHistoryItem = {
  id: string;
  preferenceKey: string;
  previousValue: boolean;
  newValue: boolean;
  createdAt: Date;
};

export type AlertPreferenceHistoryView = {
  items: AlertPreferenceHistoryItem[];
  hasMore: boolean;
  limit: number;
};

/**
 * Histórico do próprio usuário na org — membership; ≤50; sem escrita.
 */
export async function listAlertPreferenceHistory(
  userId: string,
  organizationId: string,
): Promise<AlertPreferenceHistoryView> {
  await requireMembership(userId, organizationId);
  const rows = await prisma.alertPreferenceChange.findMany({
    where: { organizationId, userId },
    orderBy: [{ createdAt: "desc" }, { id: "desc" }],
    take: ALERT_PREF_HISTORY_PAGE_SIZE + 1,
  });
  const hasMore = rows.length > ALERT_PREF_HISTORY_PAGE_SIZE;
  const page = hasMore ? rows.slice(0, ALERT_PREF_HISTORY_PAGE_SIZE) : rows;
  return {
    items: page.map((r) => ({
      id: r.id,
      preferenceKey: r.preferenceKey,
      previousValue: r.previousValue,
      newValue: r.newValue,
      createdAt: r.createdAt,
    })),
    hasMore,
    limit: ALERT_PREF_HISTORY_PAGE_SIZE,
  };
}

export function alertErrorMessage(code: string): string | null {
  switch (code) {
    case "ALERT_NOT_FOUND":
      return "Aviso não encontrado.";
    case "FORBIDDEN_ORG":
      return "Você não tem acesso a esta organização.";
    default:
      return null;
  }
}
