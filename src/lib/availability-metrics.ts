import type { SiteObservation } from "@prisma/client";
import {
  AVAILABILITY,
  CLASSIFICATION,
  OBS_SOURCE,
  type AvailabilityResult,
} from "@/lib/health";
import { prisma } from "@/lib/db";
import { requireMembership } from "@/lib/org";

export const METRICS_DEFAULT_WINDOW_HOURS = 24;
/** Teto de pontos de latência exibidos/usados (SPRINT-011 UI). */
export const METRICS_LATENCY_POINTS_CAP = 12;

export const MICROCOPY_METRICS = {
  title: "Métricas de disponibilidade (observacionais)",
  noSla: "Indicadores observacionais — sem compromisso de SLA.",
  emptyWindow: "Janela sem observações nesta origem.",
  onlyInconclusive:
    "Há observações, mas nenhuma conclusiva — disponibilidade não calculada.",
  availability: "Disponibilidade (entre conclusivas)",
  sample: "Amostra",
  conclusive: "Conclusivas",
  inconclusive: "Inconclusivas",
  latency: "Latência",
  unitMs: "ms",
  sourceLocal: "LOCAL",
  sourceSynthetic: "SYNTHETIC",
  interval: "Intervalo",
} as const;

export type MetricsWindowState =
  | "NO_DATA"
  | "ONLY_INCONCLUSIVE"
  | "HAS_METRICS";

export type LatencyPoint = {
  observedAt: Date;
  durationMs: number;
  source: string;
};

export type SourceAvailabilityMetrics = {
  source: string;
  windowStart: Date;
  windowEnd: Date;
  windowState: MetricsWindowState;
  totalCount: number;
  conclusiveCount: number;
  inconclusiveCount: number;
  maintenanceConclusiveCount: number;
  upCount: number;
  downCount: number;
  /** Conclusivas fora de manutenção (denominador de produto / gerencial). */
  productConclusiveCount: number;
  /** UP fora de manutenção (numerador de disponibilidade de produto). */
  productUpCount: number;
  /** Disponibilidade de produto: UP / conclusivas fora de manutenção */
  availabilityRatio: number | null;
  /** Série bruta: UP / todas as conclusivas (inclui manutenção) */
  availabilityRatioRaw: number | null;
  latencyMs: {
    count: number;
    min: number | null;
    max: number | null;
    avg: number | null;
  };
  latencyHistory: LatencyPoint[];
};

export type SiteAvailabilityMetrics = {
  organizationId: string;
  siteId: string;
  windowStart: Date;
  windowEnd: Date;
  bySource: SourceAvailabilityMetrics[];
};

export function isInconclusiveObservation(
  obs: Pick<SiteObservation, "classification" | "availabilityResult">,
): boolean {
  if (obs.classification === CLASSIFICATION.INCONCLUSIVE) return true;
  const result = obs.availabilityResult as AvailabilityResult;
  return (
    result === AVAILABILITY.RESTRICTED ||
    result === AVAILABILITY.TIMEOUT_AMBIGUOUS
  );
}

export function isAvailableObservation(
  obs: Pick<SiteObservation, "availabilityResult">,
): boolean {
  return obs.availabilityResult === AVAILABILITY.UP;
}

export function resolveMetricsWindow(input?: {
  windowStart?: Date;
  windowEnd?: Date;
  windowHours?: number;
}): { windowStart: Date; windowEnd: Date } {
  const windowEnd = input?.windowEnd ?? new Date();
  if (input?.windowStart) {
    return { windowStart: input.windowStart, windowEnd };
  }
  const hours = input?.windowHours ?? METRICS_DEFAULT_WINDOW_HOURS;
  const windowStart = new Date(windowEnd.getTime() - hours * 60 * 60 * 1000);
  return { windowStart, windowEnd };
}

export function aggregateObservationsForSource(
  observations: SiteObservation[],
  source: string,
  windowStart: Date,
  windowEnd: Date,
): SourceAvailabilityMetrics {
  const inWindow = observations.filter(
    (o) =>
      o.source === source &&
      o.observedAt >= windowStart &&
      o.observedAt <= windowEnd,
  );

  let conclusiveCount = 0;
  let inconclusiveCount = 0;
  let maintenanceConclusiveCount = 0;
  let upCount = 0;
  let downCount = 0;
  let upProduct = 0;
  let conclusiveProduct = 0;
  const latencyValues: number[] = [];
  const latencyHistory: LatencyPoint[] = [];

  for (const obs of inWindow) {
    if (isInconclusiveObservation(obs)) {
      inconclusiveCount += 1;
      continue;
    }
    conclusiveCount += 1;
    const inMaint = Boolean(
      (obs as SiteObservation & { inMaintenance?: boolean }).inMaintenance,
    );
    if (inMaint) {
      maintenanceConclusiveCount += 1;
    } else {
      conclusiveProduct += 1;
      if (isAvailableObservation(obs)) upProduct += 1;
    }
    if (isAvailableObservation(obs)) {
      upCount += 1;
    } else if (obs.availabilityResult === AVAILABILITY.DOWN) {
      downCount += 1;
    }
    if (obs.durationMs != null && Number.isFinite(obs.durationMs)) {
      latencyValues.push(obs.durationMs);
      latencyHistory.push({
        observedAt: obs.observedAt,
        durationMs: obs.durationMs,
        source: obs.source,
      });
    }
  }

  const totalCount = inWindow.length;
  let windowState: MetricsWindowState;
  let availabilityRatio: number | null = null;
  let availabilityRatioRaw: number | null = null;
  if (totalCount === 0) {
    windowState = "NO_DATA";
  } else if (conclusiveCount === 0) {
    windowState = "ONLY_INCONCLUSIVE";
  } else {
    windowState = "HAS_METRICS";
    availabilityRatioRaw = upCount / conclusiveCount;
    availabilityRatio =
      conclusiveProduct > 0 ? upProduct / conclusiveProduct : null;
  }

  latencyHistory.sort(
    (a, b) => b.observedAt.getTime() - a.observedAt.getTime(),
  );

  const latencyMs = {
    count: latencyValues.length,
    min: latencyValues.length ? Math.min(...latencyValues) : null,
    max: latencyValues.length ? Math.max(...latencyValues) : null,
    avg: latencyValues.length
      ? Math.round(
          (latencyValues.reduce((a, b) => a + b, 0) / latencyValues.length) * 10,
        ) / 10
      : null,
  };

  return {
    source,
    windowStart,
    windowEnd,
    windowState,
    totalCount,
    conclusiveCount,
    inconclusiveCount,
    maintenanceConclusiveCount,
    upCount,
    downCount,
    productConclusiveCount: conclusiveProduct,
    productUpCount: upProduct,
    availabilityRatio,
    availabilityRatioRaw,
    latencyMs,
    latencyHistory,
  };
}

export function aggregateSiteAvailabilityMetrics(
  observations: SiteObservation[],
  organizationId: string,
  siteId: string,
  windowStart: Date,
  windowEnd: Date,
  sources: string[] = [OBS_SOURCE.SYNTHETIC, OBS_SOURCE.LOCAL],
): SiteAvailabilityMetrics {
  return {
    organizationId,
    siteId,
    windowStart,
    windowEnd,
    bySource: sources.map((source) =>
      aggregateObservationsForSource(
        observations,
        source,
        windowStart,
        windowEnd,
      ),
    ),
  };
}

export function formatAvailabilityPercent(ratio: number | null): string {
  if (ratio == null) return "—";
  return `${(ratio * 100).toFixed(1)}%`;
}

/**
 * Métricas por site com isolamento de org (membership + filtro organizationId).
 */
export async function getSiteAvailabilityMetrics(
  userId: string,
  organizationId: string,
  siteId: string,
  options?: { windowHours?: number; windowStart?: Date; windowEnd?: Date },
): Promise<SiteAvailabilityMetrics> {
  await requireMembership(userId, organizationId);
  const site = await prisma.site.findFirst({
    where: { id: siteId, organizationId },
    select: { id: true },
  });
  if (!site) throw new Error("SITE_NOT_FOUND");

  const { windowStart, windowEnd } = resolveMetricsWindow(options);
  const observations = await prisma.siteObservation.findMany({
    where: {
      siteId,
      organizationId,
      observedAt: { gte: windowStart, lte: windowEnd },
    },
    orderBy: [{ observedAt: "desc" }, { id: "desc" }],
  });

  return aggregateSiteAvailabilityMetrics(
    observations,
    organizationId,
    siteId,
    windowStart,
    windowEnd,
  );
}
