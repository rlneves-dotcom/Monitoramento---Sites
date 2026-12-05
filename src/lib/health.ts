import type { Prisma, Site, SiteIncident, SiteObservation } from "@prisma/client";
import { ALERT_KIND, emitInternalAlertsForIncident } from "@/lib/alerts";
import { AUTH_STATUS } from "@/lib/authorization";
import { prisma } from "@/lib/db";
import { requireMembership } from "@/lib/org";

export const OBS_SOURCE = { SYNTHETIC: "SYNTHETIC" } as const;

export const AVAILABILITY = {
  UP: "UP",
  DOWN: "DOWN",
  RESTRICTED: "RESTRICTED",
  TIMEOUT_AMBIGUOUS: "TIMEOUT_AMBIGUOUS",
} as const;

export const CLASSIFICATION = {
  HEALTHY: "HEALTHY",
  SUSPECT_PENDING: "SUSPECT_PENDING",
  CONFIRMED_FAILURE: "CONFIRMED_FAILURE",
  INCONCLUSIVE: "INCONCLUSIVE",
  RECOVERED: "RECOVERED",
} as const;

export const INCIDENT_STATUS = {
  OPEN: "OPEN",
  CONFIRMED: "CONFIRMED",
  RECOVERED: "RECOVERED",
} as const;

export const INCIDENT_CONDITION = {
  AVAILABILITY_FAILURE: "AVAILABILITY_FAILURE",
} as const;

export const OBSERVATION_RETENTION = 100;

export const MICROCOPY_HEALTH = {
  syntheticBadge: "Dados sintéticos (local)",
  noExternal: "Não houve consulta externa nesta versão.",
  empty: "Ainda não há verificações",
  notEligible:
    "Site inativo ou sem autorização validada — novas observações não são gravadas.",
  healthy: "Saudável",
  suspect: "Suspeita / pendente de confirmação",
  confirmed: "Falha confirmada",
  inconclusive: "Inconclusivo",
  recovered: "Recuperado",
  unknown: "Sem classificação",
} as const;

export type AvailabilityResult =
  (typeof AVAILABILITY)[keyof typeof AVAILABILITY];
export type Classification =
  (typeof CLASSIFICATION)[keyof typeof CLASSIFICATION];

export type SyntheticObservationInput = {
  availabilityResult: AvailabilityResult;
  observedAt: Date;
  durationMs?: number | null;
  note?: string | null;
};

export function isSiteEligibleForObservations(
  site: Pick<Site, "active" | "authorizationStatus">,
): boolean {
  return site.active && site.authorizationStatus === AUTH_STATUS.APPROVED;
}

export function classificationLabel(code: string): string {
  switch (code) {
    case CLASSIFICATION.HEALTHY:
      return MICROCOPY_HEALTH.healthy;
    case CLASSIFICATION.SUSPECT_PENDING:
      return MICROCOPY_HEALTH.suspect;
    case CLASSIFICATION.CONFIRMED_FAILURE:
      return MICROCOPY_HEALTH.confirmed;
    case CLASSIFICATION.INCONCLUSIVE:
      return MICROCOPY_HEALTH.inconclusive;
    case CLASSIFICATION.RECOVERED:
      return MICROCOPY_HEALTH.recovered;
    default:
      return MICROCOPY_HEALTH.unknown;
  }
}

/** Cor acessível + texto (não só cor). */
export function classificationTone(code: string): "ok" | "warn" | "bad" | "muted" {
  switch (code) {
    case CLASSIFICATION.HEALTHY:
    case CLASSIFICATION.RECOVERED:
      return "ok";
    case CLASSIFICATION.SUSPECT_PENDING:
      return "warn";
    case CLASSIFICATION.CONFIRMED_FAILURE:
      return "bad";
    default:
      return "muted";
  }
}

function isUnequivocalFailure(result: AvailabilityResult): boolean {
  return result === AVAILABILITY.DOWN;
}

function isInconclusive(result: AvailabilityResult): boolean {
  return (
    result === AVAILABILITY.RESTRICTED ||
    result === AVAILABILITY.TIMEOUT_AMBIGUOUS
  );
}

/**
 * Classificação determinística (GO): 2 DOWN consecutivos → CONFIRMED;
 * 1º DOWN → SUSPECT; RESTRICTED/TIMEOUT → INCONCLUSIVE (quebra sequência);
 * UP após suspeita/falha → RECOVERED.
 */
export function classifyObservation(
  result: AvailabilityResult,
  previous: Pick<SiteObservation, "availabilityResult" | "classification"> | null,
): Classification {
  if (isInconclusive(result)) {
    return CLASSIFICATION.INCONCLUSIVE;
  }
  if (result === AVAILABILITY.UP) {
    if (
      previous &&
      (previous.classification === CLASSIFICATION.SUSPECT_PENDING ||
        previous.classification === CLASSIFICATION.CONFIRMED_FAILURE)
    ) {
      return CLASSIFICATION.RECOVERED;
    }
    return CLASSIFICATION.HEALTHY;
  }
  // DOWN
  if (
    previous &&
    isUnequivocalFailure(previous.availabilityResult as AvailabilityResult) &&
    (previous.classification === CLASSIFICATION.SUSPECT_PENDING ||
      previous.classification === CLASSIFICATION.CONFIRMED_FAILURE)
  ) {
    return CLASSIFICATION.CONFIRMED_FAILURE;
  }
  return CLASSIFICATION.SUSPECT_PENDING;
}

async function enforceRetention(tx: Prisma.TransactionClient, siteId: string) {
  const keep = await tx.siteObservation.findMany({
    where: { siteId },
    orderBy: [{ observedAt: "desc" }, { id: "desc" }],
    take: OBSERVATION_RETENTION,
    select: { id: true },
  });
  const keepIds = keep.map((o) => o.id);
  if (keepIds.length === 0) return;
  await tx.siteObservation.deleteMany({
    where: { siteId, id: { notIn: keepIds } },
  });
}

async function syncIncident(
  tx: Prisma.TransactionClient,
  site: Site,
  observedAt: Date,
  classification: Classification,
) {
  const open = await tx.siteIncident.findFirst({
    where: {
      siteId: site.id,
      condition: INCIDENT_CONDITION.AVAILABILITY_FAILURE,
      status: { in: [INCIDENT_STATUS.OPEN, INCIDENT_STATUS.CONFIRMED] },
    },
    orderBy: { startedAt: "desc" },
  });

  if (classification === CLASSIFICATION.SUSPECT_PENDING) {
    if (!open) {
      await tx.siteIncident.create({
        data: {
          siteId: site.id,
          organizationId: site.organizationId,
          condition: INCIDENT_CONDITION.AVAILABILITY_FAILURE,
          status: INCIDENT_STATUS.OPEN,
          startedAt: observedAt,
          uncertaintyNote:
            "Suspeita sintética — aguarda segunda verificação independente.",
        },
      });
    }
    return;
  }

  if (classification === CLASSIFICATION.CONFIRMED_FAILURE) {
    let incidentId: string | null = null;
    let newlyConfirmed = false;
    if (open) {
      if (open.status !== INCIDENT_STATUS.CONFIRMED) {
        await tx.siteIncident.update({
          where: { id: open.id },
          data: {
            status: INCIDENT_STATUS.CONFIRMED,
            confirmedAt: observedAt,
            uncertaintyNote:
              "Falha confirmada por duas observações DOWN sintéticas consecutivas.",
          },
        });
        incidentId = open.id;
        newlyConfirmed = true;
      }
    } else {
      const created = await tx.siteIncident.create({
        data: {
          siteId: site.id,
          organizationId: site.organizationId,
          condition: INCIDENT_CONDITION.AVAILABILITY_FAILURE,
          status: INCIDENT_STATUS.CONFIRMED,
          startedAt: observedAt,
          confirmedAt: observedAt,
          uncertaintyNote:
            "Falha confirmada (fixture); incidente aberto já confirmado.",
        },
      });
      incidentId = created.id;
      newlyConfirmed = true;
    }
    if (newlyConfirmed && incidentId) {
      await emitInternalAlertsForIncident(tx, {
        organizationId: site.organizationId,
        siteId: site.id,
        incidentId,
        kind: ALERT_KIND.INCIDENT_CONFIRMED,
      });
    }
    return;
  }

  if (classification === CLASSIFICATION.RECOVERED && open) {
    await tx.siteIncident.update({
      where: { id: open.id },
      data: {
        status: INCIDENT_STATUS.RECOVERED,
        recoveredAt: observedAt,
      },
    });
    await emitInternalAlertsForIncident(tx, {
      organizationId: site.organizationId,
      siteId: site.id,
      incidentId: open.id,
      kind: ALERT_KIND.INCIDENT_RECOVERED,
    });
  }
}

/** Grava observação sintética se elegível; aplica retenção e incidente único. */
export async function recordSyntheticObservation(
  userId: string,
  organizationId: string,
  siteId: string,
  input: SyntheticObservationInput,
): Promise<SiteObservation> {
  await requireMembership(userId, organizationId);

  return prisma.$transaction(async (tx) => {
    const site = await tx.site.findFirst({
      where: { id: siteId, organizationId },
    });
    if (!site) throw new Error("SITE_NOT_FOUND");
    if (!isSiteEligibleForObservations(site)) {
      throw new Error("SITE_NOT_ELIGIBLE");
    }

    const previous = await tx.siteObservation.findFirst({
      where: { siteId },
      orderBy: [{ observedAt: "desc" }, { id: "desc" }],
    });

    // Sequência só conta se observedAt for estritamente posterior
    let prevForClass: typeof previous = previous;
    if (previous && input.observedAt <= previous.observedAt) {
      prevForClass = null;
    }

    const classification = classifyObservation(
      input.availabilityResult,
      prevForClass,
    );

    const obs = await tx.siteObservation.create({
      data: {
        siteId,
        organizationId,
        observedAt: input.observedAt,
        availabilityResult: input.availabilityResult,
        durationMs: input.durationMs ?? null,
        source: OBS_SOURCE.SYNTHETIC,
        classification,
        note: input.note ?? null,
      },
    });

    await syncIncident(tx, site, input.observedAt, classification);
    await enforceRetention(tx, siteId);
    return obs;
  });
}

export async function listObservationsForSite(
  userId: string,
  organizationId: string,
  siteId: string,
): Promise<SiteObservation[]> {
  await requireMembership(userId, organizationId);
  const site = await prisma.site.findFirst({
    where: { id: siteId, organizationId },
  });
  if (!site) throw new Error("SITE_NOT_FOUND");
  return prisma.siteObservation.findMany({
    where: { siteId, organizationId },
    orderBy: [{ observedAt: "desc" }, { id: "desc" }],
    take: OBSERVATION_RETENTION,
  });
}

export async function listIncidentsForSite(
  userId: string,
  organizationId: string,
  siteId: string,
): Promise<SiteIncident[]> {
  await requireMembership(userId, organizationId);
  const site = await prisma.site.findFirst({
    where: { id: siteId, organizationId },
  });
  if (!site) throw new Error("SITE_NOT_FOUND");
  return prisma.siteIncident.findMany({
    where: { siteId, organizationId },
    orderBy: [{ startedAt: "desc" }, { id: "desc" }],
  });
}

export type SiteHealthSummary = {
  siteId: string;
  eligible: boolean;
  latest: SiteObservation | null;
  openIncident: SiteIncident | null;
};

export async function getSiteHealthSummary(
  userId: string,
  organizationId: string,
  site: Site,
): Promise<SiteHealthSummary> {
  await requireMembership(userId, organizationId);
  if (site.organizationId !== organizationId) {
    throw new Error("FORBIDDEN_ORG");
  }
  const [latest, openIncident] = await Promise.all([
    prisma.siteObservation.findFirst({
      where: { siteId: site.id, organizationId },
      orderBy: [{ observedAt: "desc" }, { id: "desc" }],
    }),
    prisma.siteIncident.findFirst({
      where: {
        siteId: site.id,
        organizationId,
        status: { in: [INCIDENT_STATUS.OPEN, INCIDENT_STATUS.CONFIRMED] },
      },
      orderBy: { startedAt: "desc" },
    }),
  ]);
  return {
    siteId: site.id,
    eligible: isSiteEligibleForObservations(site),
    latest,
    openIncident,
  };
}

export async function getOrgHealthSummaries(
  userId: string,
  organizationId: string,
): Promise<Map<string, SiteHealthSummary>> {
  await requireMembership(userId, organizationId);
  const sites = await prisma.site.findMany({
    where: { organizationId },
  });
  const map = new Map<string, SiteHealthSummary>();
  for (const site of sites) {
    map.set(site.id, await getSiteHealthSummary(userId, organizationId, site));
  }
  return map;
}

/**
 * Seed de cenários sintéticos em um site elegível (dev/teste).
 * Cenários: normal, transitório, falha confirmada, acesso restrito, recuperação.
 */
export async function seedSyntheticScenarios(
  userId: string,
  organizationId: string,
  siteId: string,
  baseTime = new Date(),
): Promise<{ count: number }> {
  const t = (minutesAgo: number) =>
    new Date(baseTime.getTime() - minutesAgo * 60_000);

  const steps: SyntheticObservationInput[] = [
    // normal
    {
      availabilityResult: AVAILABILITY.UP,
      observedAt: t(60),
      durationMs: 120,
      note: "cenário: normal",
    },
    // transitório (1 DOWN → suspeita; UP → recovered)
    {
      availabilityResult: AVAILABILITY.DOWN,
      observedAt: t(50),
      durationMs: 5000,
      note: "cenário: transitório",
    },
    {
      availabilityResult: AVAILABILITY.UP,
      observedAt: t(45),
      durationMs: 130,
      note: "cenário: transitório recuperado",
    },
    // falha confirmada (2 DOWN) + recuperação
    {
      availabilityResult: AVAILABILITY.DOWN,
      observedAt: t(35),
      durationMs: 8000,
      note: "cenário: falha 1/2",
    },
    {
      availabilityResult: AVAILABILITY.DOWN,
      observedAt: t(30),
      durationMs: 9000,
      note: "cenário: falha 2/2 confirmada",
    },
    {
      availabilityResult: AVAILABILITY.UP,
      observedAt: t(20),
      durationMs: 110,
      note: "cenário: recuperação",
    },
    // acesso restrito → inconclusivo (não = falha)
    {
      availabilityResult: AVAILABILITY.RESTRICTED,
      observedAt: t(10),
      durationMs: null,
      note: "cenário: acesso restrito",
    },
  ];

  let count = 0;
  for (const step of steps) {
    await recordSyntheticObservation(userId, organizationId, siteId, step);
    count += 1;
  }
  return { count };
}

export function healthErrorMessage(code: string): string | null {
  switch (code) {
    case "SITE_NOT_ELIGIBLE":
      return MICROCOPY_HEALTH.notEligible;
    case "SITE_NOT_FOUND":
      return "Site não encontrado.";
    case "FORBIDDEN_ORG":
      return "Você não tem acesso a esta organização.";
    default:
      return null;
  }
}
