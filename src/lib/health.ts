import type { Prisma, Site, SiteIncident, SiteObservation } from "@prisma/client";
import { ALERT_KIND, emitInternalAlertsForIncident } from "@/lib/alerts";
import { AUTH_STATUS } from "@/lib/authorization";
import { prisma } from "@/lib/db";
import { requireMembership } from "@/lib/org";

export const OBS_SOURCE = {
  SYNTHETIC: "SYNTHETIC",
  LOCAL: "LOCAL",
} as const;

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
  localBadge: "Observação local (ambiente de desenvolvimento)",
  localLimitations:
    "Cobre apenas o ambiente local de desenvolvimento — fora da oferta comercial; sem cobertura externa.",
  noExternal: "Não houve consulta externa nesta versão.",
  empty: "Ainda não há verificações",
  notEligible:
    "Site inativo ou sem autorização validada — novas observações não são gravadas.",
  observeNow: "Observar agora",
  observedOk: "Observação local registrada.",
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
  source: string = OBS_SOURCE.SYNTHETIC,
  inMaintenance: boolean = false,
) {
  const open = await tx.siteIncident.findFirst({
    where: {
      siteId: site.id,
      condition: INCIDENT_CONDITION.AVAILABILITY_FAILURE,
      status: { in: [INCIDENT_STATUS.OPEN, INCIDENT_STATUS.CONFIRMED] },
    },
    orderBy: { startedAt: "desc" },
  });

  // SPRINT-013: DOWN/CONFIRMED (e suspeita) na janela não abrem incidente novo nem alerta.
  if (
    inMaintenance &&
    (classification === CLASSIFICATION.SUSPECT_PENDING ||
      classification === CLASSIFICATION.CONFIRMED_FAILURE)
  ) {
    return;
  }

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
            "Suspeita — aguarda segunda verificação independente.",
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
              "Falha confirmada por duas observações DOWN consecutivas.",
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
            "Falha confirmada; incidente aberto já confirmado.",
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
        source,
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
      source,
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

    const { isSiteInMaintenanceAt } = await import("@/lib/maintenance");
    const inMaintenance = await isSiteInMaintenanceAt(
      siteId,
      organizationId,
      input.observedAt,
      tx,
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
        inMaintenance,
      },
    });

    await syncIncident(
      tx,
      site,
      input.observedAt,
      classification,
      OBS_SOURCE.SYNTHETIC,
      inMaintenance,
    );
    await enforceRetention(tx, siteId);
    return obs;
  });
}

/** Registro dedicado 127.0.0.1 por organização (SPRINT-009). */
export async function ensureLocalProbeSite(
  userId: string,
  organizationId: string,
): Promise<Site> {
  await requireMembership(userId, organizationId);
  const { LOCAL_PROBE_SITE } = await import("@/lib/local-probe");

  const existing = await prisma.site.findUnique({
    where: {
      organizationId_hostnameNormalized: {
        organizationId,
        hostnameNormalized: LOCAL_PROBE_SITE.hostnameNormalized,
      },
    },
  });
  if (existing) {
    if (
      !existing.active ||
      existing.authorizationStatus !== AUTH_STATUS.APPROVED
    ) {
      return prisma.site.update({
        where: { id: existing.id },
        data: {
          active: true,
          deactivatedAt: null,
          authorizationStatus: AUTH_STATUS.APPROVED,
          authorizationVerified: true,
          authorizationDeclared: true,
          decidedByUserId: userId,
          decidedAt: new Date(),
          decisionNote: "Registro de probe local (SPRINT-009).",
          evidenceRef: "local-probe",
        },
      });
    }
    return existing;
  }

  return prisma.site.create({
    data: {
      organizationId,
      name: LOCAL_PROBE_SITE.name,
      hostnameNormalized: LOCAL_PROBE_SITE.hostnameNormalized,
      urlDisplay: LOCAL_PROBE_SITE.urlDisplay,
      authorizationScope: LOCAL_PROBE_SITE.authorizationScope,
      authorizationDeclared: true,
      authorizationVerified: true,
      authorizationStatus: AUTH_STATUS.APPROVED,
      declaredByUserId: userId,
      decidedByUserId: userId,
      decidedAt: new Date(),
      decisionNote: "Registro de probe local (SPRINT-009).",
      evidenceRef: "local-probe",
      active: true,
    },
  });
}

export function isLocalProbeSite(
  site: Pick<Site, "hostnameNormalized">,
): boolean {
  return site.hostnameNormalized === "127.0.0.1";
}

/**
 * Dispara observação LOCAL do endpoint allowlisted e persiste resultado.
 * Persistência permanece disponível mesmo se o alvo estiver DOWN.
 */
export async function recordLocalProbeObservation(
  userId: string,
  organizationId: string,
  siteId: string,
  options?: {
    fetchImpl?: import("@/lib/local-probe").ProbeFetch;
    probeUrl?: URL;
    timeoutMs?: number;
  },
): Promise<SiteObservation> {
  await requireMembership(userId, organizationId);

  const site = await prisma.site.findFirst({
    where: { id: siteId, organizationId },
  });
  if (!site) throw new Error("SITE_NOT_FOUND");
  if (!isLocalProbeSite(site)) throw new Error("NOT_LOCAL_PROBE_SITE");
  if (!isSiteEligibleForObservations(site)) {
    throw new Error("SITE_NOT_ELIGIBLE");
  }

  const { probeLocalHealth } = await import("@/lib/local-probe");
  const outcome = await probeLocalHealth(
    options?.fetchImpl,
    options?.probeUrl,
    options?.timeoutMs,
  );

  const observedAt = new Date();

  return prisma.$transaction(async (tx) => {
    const previous = await tx.siteObservation.findFirst({
      where: { siteId },
      orderBy: [{ observedAt: "desc" }, { id: "desc" }],
    });

    let prevForClass: typeof previous = previous;
    if (previous && observedAt <= previous.observedAt) {
      prevForClass = null;
    }

    const classification = classifyObservation(
      outcome.availabilityResult,
      prevForClass,
    );

    const { isSiteInMaintenanceAt } = await import("@/lib/maintenance");
    const inMaintenance = await isSiteInMaintenanceAt(
      siteId,
      organizationId,
      observedAt,
      tx,
    );

    const obs = await tx.siteObservation.create({
      data: {
        siteId,
        organizationId,
        observedAt,
        availabilityResult: outcome.availabilityResult,
        durationMs: outcome.durationMs,
        source: OBS_SOURCE.LOCAL,
        classification,
        note: null,
        inMaintenance,
      },
    });

    await syncIncident(
      tx,
      site,
      observedAt,
      classification,
      OBS_SOURCE.LOCAL,
      inMaintenance,
    );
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
  /** Última observação por fonte (LOCAL / SYNTHETIC), para divergência SPRINT-038. */
  latestBySource: { source: string; observation: SiteObservation }[];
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
  const [latest, latestSynthetic, latestLocal, openIncident] =
    await Promise.all([
      prisma.siteObservation.findFirst({
        where: { siteId: site.id, organizationId },
        orderBy: [{ observedAt: "desc" }, { id: "desc" }],
      }),
      prisma.siteObservation.findFirst({
        where: {
          siteId: site.id,
          organizationId,
          source: OBS_SOURCE.SYNTHETIC,
        },
        orderBy: [{ observedAt: "desc" }, { id: "desc" }],
      }),
      prisma.siteObservation.findFirst({
        where: {
          siteId: site.id,
          organizationId,
          source: OBS_SOURCE.LOCAL,
        },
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

  const latestBySource: { source: string; observation: SiteObservation }[] =
    [];
  if (latestSynthetic) {
    latestBySource.push({
      source: OBS_SOURCE.SYNTHETIC,
      observation: latestSynthetic,
    });
  }
  if (latestLocal) {
    latestBySource.push({
      source: OBS_SOURCE.LOCAL,
      observation: latestLocal,
    });
  }

  return {
    siteId: site.id,
    eligible: isSiteEligibleForObservations(site),
    latest,
    latestBySource,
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

export function localObservationFlash(ok: string | undefined): string | null {
  if (ok === "local_obs") return MICROCOPY_HEALTH.observedOk;
  if (ok === "maintenance_created") return "Janela de manutenção agendada.";
  if (ok === "maintenance_canceled") return "Janela de manutenção cancelada.";
  if (ok === "schedule_enabled") return "Cadência local ativada.";
  if (ok === "schedule_paused") return "Cadência local pausada.";
  if (ok === "schedule_tick") return "Avaliação de cadência concluída.";
  if (ok === "keyword_saved") return "Texto esperado salvo.";
  if (ok === "fixture_saved") return "Fixture local registrada.";
  if (ok === "keyword_evaluated") return "Avaliação de integridade concluída.";
  if (ok === "pilot_verdict_recorded") return "Veredito humano registrado.";
  return null;
}
