import type { MaintenanceWindow, Site } from "@prisma/client";
import { isReviewerRole } from "@/lib/authorization";
import { prisma } from "@/lib/db";
import { requireMembership } from "@/lib/org";

export const MAINTENANCE_REASON_MAX = 200;

export const MICROCOPY_MAINTENANCE = {
  title: "Janelas de manutenção planejada",
  hint: "Indisponibilidade esperada — observações continuam registradas; sem SLA.",
  empty: "Nenhuma janela cadastrada.",
  create: "Agendar manutenção",
  cancel: "Cancelar janela",
  future: "Futura",
  active: "Ativa",
  ended: "Encerrada",
  canceled: "Cancelada",
  tzLabel: "America/Sao_Paulo",
  inMaintenanceBadge: "Em manutenção planejada",
} as const;

export type MaintenanceLifecycle = "FUTURE" | "ACTIVE" | "ENDED" | "CANCELED";

/** Intervalo semiaberto [start, end). */
export function isInstantInMaintenanceWindow(
  instant: Date,
  window: Pick<MaintenanceWindow, "startsAt" | "endsAt" | "canceledAt">,
): boolean {
  if (window.canceledAt) return false;
  const t = instant.getTime();
  return t >= window.startsAt.getTime() && t < window.endsAt.getTime();
}

export function maintenanceLifecycle(
  window: Pick<MaintenanceWindow, "startsAt" | "endsAt" | "canceledAt">,
  now: Date = new Date(),
): MaintenanceLifecycle {
  if (window.canceledAt) return "CANCELED";
  const t = now.getTime();
  if (t < window.startsAt.getTime()) return "FUTURE";
  if (t < window.endsAt.getTime()) return "ACTIVE";
  return "ENDED";
}

export function validateMaintenanceBounds(
  startsAt: Date,
  endsAt: Date,
): string | null {
  if (Number.isNaN(startsAt.getTime()) || Number.isNaN(endsAt.getTime())) {
    return "Datas inválidas.";
  }
  if (endsAt.getTime() <= startsAt.getTime()) {
    return "O fim deve ser posterior ao início.";
  }
  return null;
}

export function sanitizeMaintenanceReason(raw: string): string | null {
  const reason = raw.trim().replace(/\s+/g, " ");
  if (!reason) return null;
  if (reason.length > MAINTENANCE_REASON_MAX) return null;
  return reason;
}

/**
 * Verifica se o instante cai em alguma janela não cancelada do site.
 */
export async function isSiteInMaintenanceAt(
  siteId: string,
  organizationId: string,
  instant: Date,
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  tx: any = prisma,
): Promise<boolean> {
  const windows = await tx.maintenanceWindow.findMany({
    where: {
      siteId,
      organizationId,
      canceledAt: null,
      startsAt: { lte: instant },
      endsAt: { gt: instant },
    },
    take: 1,
    select: { id: true },
  });
  return windows.length > 0;
}

export async function listMaintenanceWindowsForSite(
  userId: string,
  organizationId: string,
  siteId: string,
): Promise<MaintenanceWindow[]> {
  await requireMembership(userId, organizationId);
  const site = await prisma.site.findFirst({
    where: { id: siteId, organizationId },
    select: { id: true },
  });
  if (!site) throw new Error("SITE_NOT_FOUND");
  return prisma.maintenanceWindow.findMany({
    where: { siteId, organizationId },
    orderBy: [{ startsAt: "desc" }, { id: "desc" }],
  });
}

export async function createMaintenanceWindow(
  userId: string,
  organizationId: string,
  siteId: string,
  input: { startsAt: Date; endsAt: Date; reason: string },
): Promise<MaintenanceWindow> {
  const membership = await requireMembership(userId, organizationId);
  if (!isReviewerRole(membership.role)) throw new Error("FORBIDDEN_ROLE");

  const site = await prisma.site.findFirst({
    where: { id: siteId, organizationId },
  });
  if (!site) throw new Error("SITE_NOT_FOUND");

  const boundsErr = validateMaintenanceBounds(input.startsAt, input.endsAt);
  if (boundsErr) throw new Error("INVALID_BOUNDS");
  const reason = sanitizeMaintenanceReason(input.reason);
  if (!reason) throw new Error("INVALID_REASON");

  return prisma.maintenanceWindow.create({
    data: {
      siteId,
      organizationId,
      startsAt: input.startsAt,
      endsAt: input.endsAt,
      reason,
      createdByUserId: userId,
      updatedByUserId: userId,
    },
  });
}

export async function cancelMaintenanceWindow(
  userId: string,
  organizationId: string,
  siteId: string,
  windowId: string,
): Promise<MaintenanceWindow> {
  const membership = await requireMembership(userId, organizationId);
  if (!isReviewerRole(membership.role)) throw new Error("FORBIDDEN_ROLE");

  const existing = await prisma.maintenanceWindow.findFirst({
    where: { id: windowId, siteId, organizationId },
  });
  if (!existing) throw new Error("WINDOW_NOT_FOUND");
  if (existing.canceledAt) return existing;

  return prisma.maintenanceWindow.update({
    where: { id: existing.id },
    data: {
      canceledAt: new Date(),
      canceledByUserId: userId,
      updatedByUserId: userId,
    },
  });
}

export function formatMaintenanceRangeUtcAsSp(
  startsAt: Date,
  endsAt: Date,
): string {
  const opts: Intl.DateTimeFormatOptions = {
    dateStyle: "short",
    timeStyle: "short",
    timeZone: "America/Sao_Paulo",
  };
  return `${startsAt.toLocaleString("pt-BR", opts)} → ${endsAt.toLocaleString("pt-BR", opts)} (${MICROCOPY_MAINTENANCE.tzLabel})`;
}

export type { Site };
