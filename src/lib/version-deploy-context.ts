import type { SiteIncident, SiteVersionDeployContext } from "@prisma/client";
import { prisma } from "@/lib/db";
import { requireMembership } from "@/lib/org";
import { looksLikeSecret, looksLikeUrl } from "@/lib/synthetic-commerce";

export const VERSION_LABEL_MAX = 80;
export const NOTES_MAX = 280;
export const VERSION_DEPLOY_MAX_ACTIVE_PER_SITE = 100;
export const VERSION_DEPLOY_RETENTION_DAYS = 90;
export const NEARBY_DEPLOY_WINDOW_MS = 24 * 60 * 60 * 1000;

export const VERSION_DEPLOY_SOURCE_MANUAL = "Manual" as const;

export const ALLOWED_DEPLOY_TIMEZONES = [
  "America/Sao_Paulo",
  "UTC",
] as const;

export type AllowedDeployTimezone =
  (typeof ALLOWED_DEPLOY_TIMEZONES)[number];

export const MICROCOPY_VERSION_DEPLOY = {
  title: "Contexto de versão e deploy (local)",
  hint: "Metadados fornecidos localmente. Proximidade temporal não demonstra causalidade.",
  add: "Registrar versão/deploy",
  remove: "Remover (lógico)",
  version: "Versão",
  notes: "Notas (opcional)",
  deployedAt: "Horário do deploy",
  timezone: "Fuso horário",
  source: "Origem",
  sourceManual: "Manual",
  empty: "Nenhum registro ativo neste site.",
  nearbyTitle: "Deploys próximos ao incidente",
  nearbyHint: "Deploy registrado próximo ao horário do incidente.",
  nearbyEmpty: "Nenhum deploy ativo na janela de ±24 h.",
  incidentNoTime: "Incidente sem horário — correlação temporal indisponível.",
  limitReached: "Limite de 100 registros ativos por site.",
} as const;

function containsForbiddenPayload(value: string): boolean {
  if (looksLikeUrl(value) || looksLikeSecret(value)) return true;
  if (/https?:\/\//i.test(value) || /\/\/[^\s]+/i.test(value)) return true;
  return false;
}

export function validateVersionLabel(raw: string): string {
  const versionLabel = raw.trim();
  if (!versionLabel) throw new Error("VERSION_LABEL_EMPTY");
  if (versionLabel.length > VERSION_LABEL_MAX) {
    throw new Error("VERSION_LABEL_TOO_LONG");
  }
  if (containsForbiddenPayload(versionLabel)) {
    throw new Error("VERSION_LABEL_FORBIDDEN");
  }
  return versionLabel;
}

export function validateNotes(raw: string | undefined | null): string | null {
  if (raw == null) return null;
  const notes = raw.trim();
  if (!notes) return null;
  if (notes.length > NOTES_MAX) throw new Error("NOTES_TOO_LONG");
  if (containsForbiddenPayload(notes)) throw new Error("NOTES_FORBIDDEN");
  return notes;
}

export function parseDeployTimezone(raw: string): AllowedDeployTimezone {
  const tz = raw.trim();
  if ((ALLOWED_DEPLOY_TIMEZONES as readonly string[]).includes(tz)) {
    return tz as AllowedDeployTimezone;
  }
  throw new Error("TIMEZONE_INVALID");
}

/**
 * Converte datetime-local (YYYY-MM-DDTHH:mm) + fuso explícito → Date UTC.
 */
export function parseDeployedAtWithTimezone(
  localDatetime: string,
  timeZone: string,
): Date {
  const local = localDatetime.trim();
  if (!/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}$/.test(local)) {
    throw new Error("DEPLOYED_AT_INVALID");
  }
  parseDeployTimezone(timeZone);

  if (timeZone === "UTC") {
    const utc = new Date(`${local}:00.000Z`);
    if (Number.isNaN(utc.getTime())) throw new Error("DEPLOYED_AT_INVALID");
    return utc;
  }

  const asUtc = new Date(`${local}:00.000Z`);
  if (Number.isNaN(asUtc.getTime())) throw new Error("DEPLOYED_AT_INVALID");

  const parts = new Intl.DateTimeFormat("en-CA", {
    timeZone,
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
    hour: "2-digit",
    minute: "2-digit",
    hourCycle: "h23",
  }).formatToParts(asUtc);
  const get = (type: string) =>
    parts.find((p) => p.type === type)?.value ?? "";
  const shown = `${get("year")}-${get("month")}-${get("day")}T${get("hour")}:${get("minute")}`;
  const desiredMs = Date.parse(`${local}:00Z`);
  const shownMs = Date.parse(`${shown}:00Z`);
  if (Number.isNaN(desiredMs) || Number.isNaN(shownMs)) {
    throw new Error("DEPLOYED_AT_INVALID");
  }
  return new Date(asUtc.getTime() + (desiredMs - shownMs));
}

export function isExpiredDeploy(
  deployedAt: Date,
  now = new Date(),
): boolean {
  const ageMs = now.getTime() - deployedAt.getTime();
  return ageMs >= VERSION_DEPLOY_RETENTION_DAYS * 24 * 60 * 60 * 1000;
}

export function isActiveDeployRecord(
  row: Pick<
    SiteVersionDeployContext,
    "removedAt" | "contentPurgedAt" | "deployedAt"
  >,
  now = new Date(),
): boolean {
  if (row.removedAt) return false;
  if (row.contentPurgedAt) return false;
  if (isExpiredDeploy(row.deployedAt, now)) return false;
  return true;
}

async function requireSiteInScope(
  organizationId: string,
  siteId: string,
): Promise<void> {
  const site = await prisma.site.findFirst({
    where: { id: siteId, organizationId },
    select: { id: true },
  });
  if (!site) throw new Error("SITE_NOT_FOUND");
}

/** Purge de conteúdo após 90 dias do deploy (inclusive soft-removed). */
export async function purgeExpiredVersionDeployContent(
  organizationId: string,
  siteId: string,
  now = new Date(),
): Promise<number> {
  const cutoff = new Date(
    now.getTime() - VERSION_DEPLOY_RETENTION_DAYS * 24 * 60 * 60 * 1000,
  );
  const res = await prisma.siteVersionDeployContext.updateMany({
    where: {
      organizationId,
      siteId,
      contentPurgedAt: null,
      deployedAt: { lt: cutoff },
    },
    data: {
      versionLabel: "",
      notes: null,
      contentPurgedAt: now,
    },
  });
  return res.count;
}

export async function listActiveVersionDeploysForSite(
  userId: string,
  organizationId: string,
  siteId: string,
  now = new Date(),
): Promise<SiteVersionDeployContext[]> {
  await requireMembership(userId, organizationId);
  await requireSiteInScope(organizationId, siteId);
  await purgeExpiredVersionDeployContent(organizationId, siteId, now);

  const rows = await prisma.siteVersionDeployContext.findMany({
    where: {
      organizationId,
      siteId,
      removedAt: null,
      contentPurgedAt: null,
      deployedAt: {
        gte: new Date(
          now.getTime() -
            VERSION_DEPLOY_RETENTION_DAYS * 24 * 60 * 60 * 1000,
        ),
      },
    },
    orderBy: [{ deployedAt: "desc" }, { id: "desc" }],
  });
  return rows;
}

export type NearbyDeployView = {
  record: SiteVersionDeployContext;
  distanceMs: number;
};

/**
 * Deploys ativos na janela ±24h do startedAt do incidente.
 * Ordena por menor distância temporal; empate → mais recente primeiro.
 */
export function selectNearbyDeploysForIncident(
  incident: Pick<SiteIncident, "startedAt"> | { startedAt: Date | null },
  deploys: SiteVersionDeployContext[],
  now = new Date(),
): {
  status: "NO_INCIDENT_TIME" | "EMPTY" | "OK";
  items: NearbyDeployView[];
} {
  if (!incident.startedAt) {
    return { status: "NO_INCIDENT_TIME", items: [] };
  }
  const t0 = incident.startedAt.getTime();
  const items: NearbyDeployView[] = [];
  for (const d of deploys) {
    if (!isActiveDeployRecord(d, now)) continue;
    const distanceMs = Math.abs(d.deployedAt.getTime() - t0);
    if (distanceMs > NEARBY_DEPLOY_WINDOW_MS) continue;
    items.push({ record: d, distanceMs });
  }
  items.sort((a, b) => {
    if (a.distanceMs !== b.distanceMs) return a.distanceMs - b.distanceMs;
    return b.record.deployedAt.getTime() - a.record.deployedAt.getTime();
  });
  return {
    status: items.length === 0 ? "EMPTY" : "OK",
    items,
  };
}

export async function addVersionDeployContext(
  userId: string,
  organizationId: string,
  siteId: string,
  input: {
    versionLabel: string;
    notes?: string;
    deployedAtLocal: string;
    timezone: string;
  },
  now = new Date(),
): Promise<SiteVersionDeployContext> {
  await requireMembership(userId, organizationId);
  await requireSiteInScope(organizationId, siteId);
  await purgeExpiredVersionDeployContent(organizationId, siteId, now);

  const versionLabel = validateVersionLabel(input.versionLabel);
  const notes = validateNotes(input.notes);
  const deployedAtTimezone = parseDeployTimezone(input.timezone);
  const deployedAt = parseDeployedAtWithTimezone(
    input.deployedAtLocal,
    deployedAtTimezone,
  );

  return prisma.$transaction(async (tx) => {
    const active = await tx.siteVersionDeployContext.count({
      where: {
        organizationId,
        siteId,
        removedAt: null,
        contentPurgedAt: null,
        deployedAt: {
          gte: new Date(
            now.getTime() -
              VERSION_DEPLOY_RETENTION_DAYS * 24 * 60 * 60 * 1000,
          ),
        },
      },
    });
    if (active >= VERSION_DEPLOY_MAX_ACTIVE_PER_SITE) {
      throw new Error("VERSION_DEPLOY_LIMIT");
    }
    return tx.siteVersionDeployContext.create({
      data: {
        organizationId,
        siteId,
        versionLabel,
        notes,
        source: VERSION_DEPLOY_SOURCE_MANUAL,
        deployedAt,
        deployedAtTimezone,
        createdByUserId: userId,
      },
    });
  });
}

export async function softRemoveVersionDeployContext(
  userId: string,
  organizationId: string,
  siteId: string,
  recordId: string,
): Promise<SiteVersionDeployContext> {
  await requireMembership(userId, organizationId);
  await requireSiteInScope(organizationId, siteId);

  const existing = await prisma.siteVersionDeployContext.findFirst({
    where: {
      id: recordId,
      organizationId,
      siteId,
      removedAt: null,
      contentPurgedAt: null,
    },
  });
  if (!existing) throw new Error("VERSION_DEPLOY_NOT_FOUND");

  return prisma.siteVersionDeployContext.update({
    where: { id: existing.id },
    data: {
      removedAt: new Date(),
      removedByUserId: userId,
    },
  });
}
