import type { IncidentEvidence, SiteObservation } from "@prisma/client";
import type { IncidentDiagnosticView } from "@/lib/diagnostic-panel";
import { CLASSIFICATION } from "@/lib/health";

export const CONFIDENCE_LEVEL = {
  INSUFICIENTE: "INSUFICIENTE",
  BAIXA: "BAIXA",
  MODERADA: "MODERADA",
  ALTA: "ALTA",
} as const;

export type ConfidenceLevel =
  (typeof CONFIDENCE_LEVEL)[keyof typeof CONFIDENCE_LEVEL];

export const MICROCOPY_CONFIDENCE = {
  title: "Confiança do diagnóstico",
  hint: "O nível indica quanto as evidências sustentam o diagnóstico. A causa raiz requer validação humana.",
  level: "Nível",
  factors: "Fatores que sustentam",
  gaps: "Lacunas que limitam",
  contradictions: "Contradições relevantes",
  hypothesesNote: "Hipóteses identificadas para revisão humana (não elevam o nível).",
  noFactors: "Nenhum fator de sustentação.",
  noGaps: "Nenhuma lacuna adicional além das estruturais do painel.",
  noContradictions: "Nenhuma contradição relevante entre evidências utilizáveis.",
} as const;

export type DiagnosticConfidenceResult = {
  level: ConfidenceLevel;
  factors: string[];
  gaps: string[];
  contradictions: string[];
  hypothesisCount: number;
  directCount: number;
  indirectCount: number;
};

function dedupeKey(e: IncidentEvidence): string {
  const body = (e.versionRef ?? e.description).trim().toLowerCase();
  return `${e.evidenceKind}|${body}|${e.occurredAt.toISOString()}`;
}

function uniqueEvidences(items: IncidentEvidence[]): IncidentEvidence[] {
  const seen = new Set<string>();
  const out: IncidentEvidence[] = [];
  for (const e of items) {
    const key = dedupeKey(e);
    if (seen.has(key)) continue;
    seen.add(key);
    out.push(e);
  }
  return out;
}

function observationConflict(observations: SiteObservation[]): boolean {
  let failure = false;
  let healthy = false;
  for (const o of observations) {
    if (
      o.classification === CLASSIFICATION.CONFIRMED_FAILURE ||
      o.classification === CLASSIFICATION.SUSPECT_PENDING
    ) {
      failure = true;
    }
    if (
      o.classification === CLASSIFICATION.HEALTHY ||
      o.classification === CLASSIFICATION.RECOVERED
    ) {
      healthy = true;
    }
  }
  return failure && healthy;
}

function versionRefConflict(versionRefs: IncidentEvidence[]): boolean {
  const values = new Set(
    versionRefs
      .map((e) => (e.versionRef ?? "").trim().toLowerCase())
      .filter(Boolean),
  );
  return values.size > 1;
}

/**
 * Confiança determinística sob demanda (SPRINT-027).
 * AppLogImport fora. Hipóteses não elevam o nível. Sem persistência.
 */
export function computeDiagnosticConfidence(
  view: IncidentDiagnosticView,
): DiagnosticConfidenceResult {
  const direct = uniqueEvidences(view.evidence.evidences);
  const indirect = uniqueEvidences(view.versionDeploy.versionRefs);
  const hypotheses = view.evidence.hypotheses;
  const factors: string[] = [];
  const gaps: string[] = [...view.gaps];
  const contradictions: string[] = [];

  if (direct.length > 0) {
    factors.push(
      `${direct.length} evidência(s) direta(s) utilizável(is) (após deduplicar).`,
    );
  }
  if (indirect.length > 0) {
    factors.push(
      `${indirect.length} referência(s) de versão (apoio indireto).`,
    );
  }
  if (view.versionDeploy.deploys.length > 0) {
    factors.push(
      `${view.versionDeploy.deploys.length} deploy(s) temporalmente próximo(s) (contexto; não eleva sozinho).`,
    );
  }
  if (hypotheses.length > 0) {
    gaps.push(MICROCOPY_CONFIDENCE.hypothesesNote);
  }

  const usableCount = direct.length + indirect.length;
  const hasObsConflict = observationConflict(view.observations.items);
  const hasVersionConflict = versionRefConflict(indirect);
  const hasRelevantContradiction = hasObsConflict || hasVersionConflict;

  if (hasObsConflict) {
    contradictions.push(
      "Observações na janela misturam falha e recuperação/saudável.",
    );
  }
  if (hasVersionConflict) {
    contradictions.push(
      "Referências de versão distintas e conflitantes no incidente.",
    );
  }

  // Org/site/período/origem: evidências do painel já escopadas; exigir occurredAt+source
  const directComplete = direct.filter(
    (e) =>
      Boolean(e.organizationId) &&
      Boolean(e.siteId) &&
      Boolean(e.occurredAt) &&
      Boolean(e.source),
  );

  let level: ConfidenceLevel;

  if (usableCount === 0) {
    level = CONFIDENCE_LEVEL.INSUFICIENTE;
    if (!gaps.some((g) => /evidência/i.test(g))) {
      gaps.push("Nenhuma evidência autorizada e utilizável no recorte.");
    }
  } else if (hasRelevantContradiction) {
    level = CONFIDENCE_LEVEL.BAIXA;
    factors.push("Contradição relevante limita o nível a Baixa.");
  } else if (directComplete.length === 0) {
    // só indiretas / incompletas
    level = CONFIDENCE_LEVEL.BAIXA;
    gaps.push("Cobertura incompleta: sem evidência direta utilizável.");
  } else if (directComplete.length >= 2) {
    level = CONFIDENCE_LEVEL.ALTA;
    factors.push(
      "Duas ou mais evidências diretas, independentes e convergentes.",
    );
  } else {
    // exatamente 1 direta completa, sem contradição
    level = CONFIDENCE_LEVEL.MODERADA;
    factors.push(
      "Evidência direta com organização, site, período e origem identificados.",
    );
  }

  return {
    level,
    factors: factors.length > 0 ? factors : [MICROCOPY_CONFIDENCE.noFactors],
    gaps: gaps.length > 0 ? gaps : [MICROCOPY_CONFIDENCE.noGaps],
    contradictions:
      contradictions.length > 0
        ? contradictions
        : [MICROCOPY_CONFIDENCE.noContradictions],
    hypothesisCount: hypotheses.length,
    directCount: direct.length,
    indirectCount: indirect.length,
  };
}

export function confidenceLevelLabel(level: ConfidenceLevel): string {
  switch (level) {
    case CONFIDENCE_LEVEL.INSUFICIENTE:
      return "Insuficiente";
    case CONFIDENCE_LEVEL.BAIXA:
      return "Baixa";
    case CONFIDENCE_LEVEL.MODERADA:
      return "Moderada";
    case CONFIDENCE_LEVEL.ALTA:
      return "Alta";
    default:
      return level;
  }
}
