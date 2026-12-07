import type { SiteObservation } from "@prisma/client";
import {
  METRICS_DEFAULT_WINDOW_HOURS,
  METRICS_LATENCY_POINTS_CAP,
  resolveMetricsWindow,
} from "@/lib/availability-metrics";
import { OBS_SOURCE } from "@/lib/health";
import { prisma } from "@/lib/db";
import { requireMembership } from "@/lib/org";

export const EXPERIENCE_MIN_SAMPLES = 5;

export const EXPERIENCE_TREND = {
  IMPROVING: "IMPROVING",
  STABLE: "STABLE",
  DEGRADING: "DEGRADING",
  INSUFFICIENT: "INSUFFICIENT",
} as const;

export type ExperienceTrend =
  (typeof EXPERIENCE_TREND)[keyof typeof EXPERIENCE_TREND];

export const MICROCOPY_EXPERIENCE = {
  title: "Tendência de experiência (latência local)",
  hint: "Somente medições LOCAL já gravadas — sem RUM, CWV ou performance externa. Sem SLA.",
  trend: "Tendência",
  improving: "Melhorando (latência em queda)",
  stable: "Estável",
  degrading: "Piorando (latência em alta)",
  insufficient: "Dados locais insuficientes para tendência",
  sample: "Amostras válidas",
  window: "Janela",
  source: "Origem",
  limits: "Limites aplicados",
} as const;

export type ExperienceLatencyPoint = {
  observedAt: Date;
  durationMs: number;
};

export type ExperiencePerformanceView = {
  organizationId: string;
  siteId: string;
  source: string;
  windowStart: Date;
  windowEnd: Date;
  sampleCount: number;
  minSamples: number;
  pointsCap: number;
  windowHours: number;
  trend: ExperienceTrend;
  /** Variação relativa da latência (fim − início) / início; null se insuficiente */
  relativeChange: number | null;
  reason: string;
  points: ExperienceLatencyPoint[];
};

/**
 * durationMs válido: número finito ≥ 0 (nulo / NaN / Inf / negativo descartados).
 */
export function isValidDurationMs(value: unknown): value is number {
  return typeof value === "number" && Number.isFinite(value) && value >= 0;
}

export function experienceTrendLabel(trend: ExperienceTrend): string {
  switch (trend) {
    case EXPERIENCE_TREND.IMPROVING:
      return MICROCOPY_EXPERIENCE.improving;
    case EXPERIENCE_TREND.STABLE:
      return MICROCOPY_EXPERIENCE.stable;
    case EXPERIENCE_TREND.DEGRADING:
      return MICROCOPY_EXPERIENCE.degrading;
    default:
      return MICROCOPY_EXPERIENCE.insufficient;
  }
}

/**
 * Avaliador puro: pontos LOCAL válidos → tendência ou INSUFFICIENT.
 * Usa no máximo `pointsCap` pontos mais recentes (teto SPRINT-011).
 */
export function computeExperienceTrend(
  observations: Array<Pick<SiteObservation, "source" | "observedAt" | "durationMs">>,
  options?: {
    source?: string;
    windowStart?: Date;
    windowEnd?: Date;
    minSamples?: number;
    pointsCap?: number;
    /** Fração relativa abaixo da qual se considera STABLE (default 5%). */
    stableBand?: number;
  },
): {
  trend: ExperienceTrend;
  relativeChange: number | null;
  reason: string;
  points: ExperienceLatencyPoint[];
  sampleCount: number;
} {
  const source = options?.source ?? OBS_SOURCE.LOCAL;
  const minSamples = options?.minSamples ?? EXPERIENCE_MIN_SAMPLES;
  const pointsCap = options?.pointsCap ?? METRICS_LATENCY_POINTS_CAP;
  const stableBand = options?.stableBand ?? 0.05;
  const windowStart = options?.windowStart;
  const windowEnd = options?.windowEnd;

  const filtered = observations
    .filter((o) => o.source === source)
    .filter((o) => {
      if (windowStart && o.observedAt < windowStart) return false;
      if (windowEnd && o.observedAt > windowEnd) return false;
      return isValidDurationMs(o.durationMs);
    })
    .map((o) => ({
      observedAt: o.observedAt,
      durationMs: o.durationMs as number,
    }))
    .sort((a, b) => b.observedAt.getTime() - a.observedAt.getTime())
    .slice(0, pointsCap)
    .sort((a, b) => a.observedAt.getTime() - b.observedAt.getTime());

  const sampleCount = filtered.length;
  if (sampleCount < minSamples) {
    return {
      trend: EXPERIENCE_TREND.INSUFFICIENT,
      relativeChange: null,
      reason: "insufficient_local_samples",
      points: filtered,
      sampleCount,
    };
  }

  const first = filtered[0]!.durationMs;
  const last = filtered[filtered.length - 1]!.durationMs;
  if (first === 0) {
    // evita divisão por zero: compara absoluto
    const delta = last - first;
    if (delta === 0) {
      return {
        trend: EXPERIENCE_TREND.STABLE,
        relativeChange: 0,
        reason: "latency_unchanged",
        points: filtered,
        sampleCount,
      };
    }
    return {
      trend: delta > 0 ? EXPERIENCE_TREND.DEGRADING : EXPERIENCE_TREND.IMPROVING,
      relativeChange: null,
      reason: delta > 0 ? "latency_up_from_zero" : "latency_down_from_zero",
      points: filtered,
      sampleCount,
    };
  }

  const relativeChange = (last - first) / first;
  if (Math.abs(relativeChange) <= stableBand) {
    return {
      trend: EXPERIENCE_TREND.STABLE,
      relativeChange,
      reason: "latency_within_stable_band",
      points: filtered,
      sampleCount,
    };
  }
  if (relativeChange < 0) {
    return {
      trend: EXPERIENCE_TREND.IMPROVING,
      relativeChange,
      reason: "latency_decreasing",
      points: filtered,
      sampleCount,
    };
  }
  return {
    trend: EXPERIENCE_TREND.DEGRADING,
    relativeChange,
    reason: "latency_increasing",
    points: filtered,
    sampleCount,
  };
}

export async function getExperiencePerformanceView(
  userId: string,
  organizationId: string,
  siteId: string,
  options?: { windowHours?: number },
): Promise<ExperiencePerformanceView> {
  await requireMembership(userId, organizationId);
  const site = await prisma.site.findFirst({
    where: { id: siteId, organizationId },
    select: { id: true },
  });
  if (!site) throw new Error("SITE_NOT_FOUND");

  const windowHours = options?.windowHours ?? METRICS_DEFAULT_WINDOW_HOURS;
  const { windowStart, windowEnd } = resolveMetricsWindow({ windowHours });
  const observations = await prisma.siteObservation.findMany({
    where: {
      siteId,
      organizationId,
      source: OBS_SOURCE.LOCAL,
      observedAt: { gte: windowStart, lte: windowEnd },
    },
    orderBy: [{ observedAt: "desc" }, { id: "desc" }],
    select: {
      source: true,
      observedAt: true,
      durationMs: true,
    },
  });

  const computed = computeExperienceTrend(observations, {
    source: OBS_SOURCE.LOCAL,
    windowStart,
    windowEnd,
    minSamples: EXPERIENCE_MIN_SAMPLES,
    pointsCap: METRICS_LATENCY_POINTS_CAP,
  });

  return {
    organizationId,
    siteId,
    source: OBS_SOURCE.LOCAL,
    windowStart,
    windowEnd,
    sampleCount: computed.sampleCount,
    minSamples: EXPERIENCE_MIN_SAMPLES,
    pointsCap: METRICS_LATENCY_POINTS_CAP,
    windowHours,
    trend: computed.trend,
    relativeChange: computed.relativeChange,
    reason: computed.reason,
    points: computed.points,
  };
}
