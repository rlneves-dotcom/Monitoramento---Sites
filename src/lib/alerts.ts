import type { Prisma } from "@prisma/client";
import { prisma } from "@/lib/db";
import { requireMembership } from "@/lib/org";

export const ALERT_KIND = {
  INCIDENT_CONFIRMED: "INCIDENT_CONFIRMED",
  INCIDENT_RECOVERED: "INCIDENT_RECOVERED",
} as const;

export type AlertKind = (typeof ALERT_KIND)[keyof typeof ALERT_KIND];

export const ALERT_READ_RETENTION_DAYS = 90;

export const MICROCOPY_ALERTS = {
  syntheticBadge: "Dados sintéticos (local)",
  channelNote: "Somente avisos internos neste ambiente — sem e-mail/SMS.",
  empty: "Nenhum aviso.",
  confirmed: "Incidente confirmado",
  recovered: "Incidente recuperado",
  markedRead: "Aviso marcado como lido.",
  prefsSaved: "Preferências salvas.",
} as const;

export function alertDedupeKey(incidentId: string, kind: AlertKind): string {
  return `${incidentId}|${kind}`;
}

export function alertKindLabel(kind: string): string {
  if (kind === ALERT_KIND.INCIDENT_CONFIRMED) return MICROCOPY_ALERTS.confirmed;
  if (kind === ALERT_KIND.INCIDENT_RECOVERED) return MICROCOPY_ALERTS.recovered;
  return kind;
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
  // Ausência = defaults true
  if (!pref) return true;
  if (kind === ALERT_KIND.INCIDENT_CONFIRMED) return pref.notifyConfirmed;
  return pref.notifyRecovered;
}

/** Emite avisos para todos os memberships da org (prefs + tombstone). */
export async function emitInternalAlertsForIncident(
  tx: Tx,
  params: {
    organizationId: string;
    siteId: string;
    incidentId: string;
    kind: AlertKind;
    /** SYNTHETIC (default) | LOCAL */
    source?: string;
  },
): Promise<number> {
  const {
    organizationId,
    siteId,
    incidentId,
    kind,
    source = "SYNTHETIC",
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

    const emitted = await tx.alertEmission.findUnique({
      where: { userId_dedupeKey: { userId: m.userId, dedupeKey } },
    });
    if (emitted) continue;

    await tx.alertEmission.create({
      data: { organizationId, userId: m.userId, dedupeKey },
    });
    await tx.internalAlert.create({
      data: {
        organizationId,
        siteId,
        incidentId,
        userId: m.userId,
        kind,
        dedupeKey,
        source,
      },
    });
    created += 1;
  }
  return created;
}

/** Remove avisos lidos com mais de 90 dias (não remove tombstone). */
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

export async function countUnreadAlerts(
  userId: string,
  organizationId: string,
): Promise<number> {
  await requireMembership(userId, organizationId);
  await purgeExpiredReadAlerts(organizationId, userId);
  return prisma.internalAlert.count({
    where: { organizationId, userId, readAt: null },
  });
}

export async function listAlertsForUser(
  userId: string,
  organizationId: string,
  filter: "all" | "unread" | "read" = "all",
) {
  await requireMembership(userId, organizationId);
  await purgeExpiredReadAlerts(organizationId, userId);
  const where: Prisma.InternalAlertWhereInput = {
    organizationId,
    userId,
  };
  if (filter === "unread") where.readAt = null;
  if (filter === "read") where.readAt = { not: null };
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
  return prisma.alertPreference.upsert({
    where: { organizationId_userId: { organizationId, userId } },
    create: {
      organizationId,
      userId,
      notifyConfirmed: input.notifyConfirmed,
      notifyRecovered: input.notifyRecovered,
    },
    update: {
      notifyConfirmed: input.notifyConfirmed,
      notifyRecovered: input.notifyRecovered,
    },
  });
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
