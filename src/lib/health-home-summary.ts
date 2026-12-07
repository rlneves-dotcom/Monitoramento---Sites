import type { SiteIncident, SiteObservation } from "@prisma/client";
import {
  CLASSIFICATION,
  classificationLabel,
  type SiteHealthSummary,
} from "@/lib/health";

/** Janela de atualidade do GO SPRINT-038 (UTC, limite inclusive). */
export const HEALTH_RECENT_WINDOW_MS = 24 * 60 * 60 * 1000;

export const MICROCOPY_HEALTH_HOME = {
  title: "Resumo de saúde",
  hint: "Somente dados locais já gravados — sem verificação sob demanda nesta tela.",
  classification: "Classificação",
  freshness: "Atualidade",
  recent: "Observação recente",
  stale: "Sem observação recente",
  missing: "Sem observação registrada",
  lastAt: "Última observação",
  openIncident: "Incidente ativo",
  divergence: "Sinais divergentes",
  noDivergence: "Sem divergência entre sinais disponíveis.",
  source: "Fonte",
  observationDoesNotClose:
    "A observação, por si só, não encerra o incidente ativo.",
  gapNotStatus:
    "Lacuna de dados não classifica o site como saudável nem indisponível.",
} as const;

export type HealthFreshnessKind = "RECENT" | "STALE" | "MISSING";

export type HealthFreshness = {
  kind: HealthFreshnessKind;
  label: string;
  lastObservedAt: Date | null;
};

/** Classe CSS do badge de atualidade (texto + cor; SPRINT-059). */
export function freshnessBadgeClass(kind: HealthFreshnessKind): string {
  switch (kind) {
    case "RECENT":
      return "freshness-pill freshness-recent";
    case "STALE":
      return "freshness-pill freshness-stale";
    case "MISSING":
      return "freshness-pill freshness-missing";
  }
}

export type HealthDivergenceSignal = {
  kind: "INCIDENT_VS_OBSERVATION" | "SOURCE_CONFLICT";
  label: string;
  details: string[];
};

export type SiteHealthHomeRow = {
  siteId: string;
  eligible: boolean;
  /** Classificação da última observação válida (se houver) — independente da atualidade. */
  classificationCode: string | null;
  classificationLabel: string | null;
  freshness: HealthFreshness;
  openIncident: SiteIncident | null;
  divergences: HealthDivergenceSignal[];
  sourceSignals: { source: string; classification: string; observedAt: Date }[];
};

function isFailureLike(classification: string): boolean {
  return (
    classification === CLASSIFICATION.CONFIRMED_FAILURE ||
    classification === CLASSIFICATION.SUSPECT_PENDING
  );
}

function isHealthyLike(classification: string): boolean {
  return (
    classification === CLASSIFICATION.HEALTHY ||
    classification === CLASSIFICATION.RECOVERED
  );
}

/**
 * Recente se observedAt ∈ [now - 24h, now] em UTC (limite inferior inclusive).
 */
export function computeObservationFreshness(
  observedAt: Date | null | undefined,
  now = new Date(),
): HealthFreshness {
  if (!observedAt) {
    return {
      kind: "MISSING",
      label: MICROCOPY_HEALTH_HOME.missing,
      lastObservedAt: null,
    };
  }
  const age = now.getTime() - observedAt.getTime();
  if (age >= 0 && age <= HEALTH_RECENT_WINDOW_MS) {
    return {
      kind: "RECENT",
      label: MICROCOPY_HEALTH_HOME.recent,
      lastObservedAt: observedAt,
    };
  }
  return {
    kind: "STALE",
    label: MICROCOPY_HEALTH_HOME.stale,
    lastObservedAt: observedAt,
  };
}

export function collectSourceSignals(
  summary: Pick<SiteHealthSummary, "latest" | "latestBySource">,
): { source: string; classification: string; observedAt: Date }[] {
  const out: { source: string; classification: string; observedAt: Date }[] =
    [];
  for (const entry of summary.latestBySource ?? []) {
    if (!entry.observation) continue;
    out.push({
      source: entry.source,
      classification: entry.observation.classification,
      observedAt: entry.observation.observedAt,
    });
  }
  if (out.length === 0 && summary.latest) {
    out.push({
      source: summary.latest.source,
      classification: summary.latest.classification,
      observedAt: summary.latest.observedAt,
    });
  }
  return out;
}

export function detectHealthDivergences(
  latest: SiteObservation | null,
  openIncident: SiteIncident | null,
  sourceSignals: { source: string; classification: string; observedAt: Date }[],
): HealthDivergenceSignal[] {
  const divergences: HealthDivergenceSignal[] = [];

  if (
    openIncident &&
    latest &&
    isHealthyLike(latest.classification)
  ) {
    divergences.push({
      kind: "INCIDENT_VS_OBSERVATION",
      label: "Incidente ativo com observação recente de normalidade",
      details: [
        `Incidente ${openIncident.status} desde ${openIncident.startedAt.toISOString()}`,
        `Observação ${latest.source}: ${classificationLabel(latest.classification)} @ ${latest.observedAt.toISOString()}`,
        MICROCOPY_HEALTH_HOME.observationDoesNotClose,
      ],
    });
  }

  const failureSources = sourceSignals.filter((s) =>
    isFailureLike(s.classification),
  );
  const healthySources = sourceSignals.filter((s) =>
    isHealthyLike(s.classification),
  );
  if (failureSources.length > 0 && healthySources.length > 0) {
    divergences.push({
      kind: "SOURCE_CONFLICT",
      label: "Fontes com classificações incompatíveis",
      details: [
        ...failureSources.map(
          (s) =>
            `${MICROCOPY_HEALTH_HOME.source} ${s.source}: ${classificationLabel(s.classification)} @ ${s.observedAt.toISOString()}`,
        ),
        ...healthySources.map(
          (s) =>
            `${MICROCOPY_HEALTH_HOME.source} ${s.source}: ${classificationLabel(s.classification)} @ ${s.observedAt.toISOString()}`,
        ),
      ],
    });
  }

  return divergences;
}

export function buildSiteHealthHomeRow(
  summary: SiteHealthSummary,
  now = new Date(),
): SiteHealthHomeRow {
  const latest = summary.latest;
  const freshness = computeObservationFreshness(latest?.observedAt, now);
  const sourceSignals = collectSourceSignals(summary);
  const divergences = detectHealthDivergences(
    latest,
    summary.openIncident,
    sourceSignals,
  );

  return {
    siteId: summary.siteId,
    eligible: summary.eligible,
    classificationCode: latest?.classification ?? null,
    classificationLabel: latest
      ? classificationLabel(latest.classification)
      : null,
    freshness,
    openIncident: summary.openIncident,
    divergences,
    sourceSignals,
  };
}

export function buildOrgHealthHomeRows(
  summaries: Map<string, SiteHealthSummary>,
  now = new Date(),
): SiteHealthHomeRow[] {
  return [...summaries.values()].map((s) => buildSiteHealthHomeRow(s, now));
}
