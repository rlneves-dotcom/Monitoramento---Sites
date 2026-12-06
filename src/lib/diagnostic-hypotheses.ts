import type { IncidentEvidence, SiteObservation } from "@prisma/client";
import type { IncidentDiagnosticView } from "@/lib/diagnostic-panel";
import {
  CONFIDENCE_LEVEL,
  computeDiagnosticConfidence,
  type ConfidenceLevel,
  type DiagnosticConfidenceResult,
} from "@/lib/diagnostic-confidence";
import {
  AVAILABILITY,
  CLASSIFICATION,
} from "@/lib/health";

/** Templates fechados do GO SPRINT-037. */
export const HYPOTHESIS_TEMPLATE = {
  RECURRING_FAILURE: "RECURRING_FAILURE",
  SOURCE_DIVERGENCE: "SOURCE_DIVERGENCE",
  RECOVERY_AFTER_FAILURE: "RECOVERY_AFTER_FAILURE",
} as const;

export type HypothesisTemplateId =
  (typeof HYPOTHESIS_TEMPLATE)[keyof typeof HYPOTHESIS_TEMPLATE];

/** Único tipo de verificação disponível nas observações locais. */
export const CHECK_TYPE_AVAILABILITY = "AVAILABILITY" as const;

export const ACCEPTED_HYPOTHESIS_MARKER = "HIPOTESE_ACEITA" as const;

export const MICROCOPY_HYPOTHESES = {
  title: "Hipóteses sugeridas (assistidas)",
  hint: "Sugestões determinísticas a partir de sinais já importados. Observação ≠ hipótese ≠ causa confirmada. Sem correção automática.",
  notCause: "Aceitar uma hipótese não confirma a causa nem dispara correções.",
  observationsLabel: "Observações verificáveis",
  hypothesesLabel: "Hipóteses sugeridas",
  confirmedCauseLabel: "Causa confirmada",
  noConfirmedCause:
    "Nenhuma causa confirmada automaticamente — validação humana obrigatória.",
  support: "Sinais de suporte",
  missing: "Sinais em falta",
  humanCheck: "Verificação humana sugerida",
  confidence: "Confiança 027",
  confidenceUnavailable:
    "Confiança indisponível (janela do incidente sem horário). Aceite bloqueado até poder ser avaliada.",
  accept: "Aceitar hipótese",
  dismiss: "Descartar nesta sessão",
  dismissed: "Descartada nesta sessão",
  accepted: "Hipótese aceita (registrada)",
  insufficient: "Sinais insuficientes",
  available: "Sinais suficientes",
  cannotAccept: "Aceite indisponível",
  empty: "Nenhuma sugestão calculável neste incidente.",
  templates: {
    RECURRING_FAILURE: "Falha recorrente na verificação",
    SOURCE_DIVERGENCE: "Divergência entre fontes",
    RECOVERY_AFTER_FAILURE: "Recuperação observada após falha",
  },
} as const;

export type HypothesisSignalStatus = "AVAILABLE" | "INSUFFICIENT";

export type HypothesisSuggestion = {
  templateId: HypothesisTemplateId;
  title: string;
  status: HypothesisSignalStatus;
  supportSignals: string[];
  missingSignals: string[];
  evidenceRefs: string[];
  acceptKey: string;
  humanCheck: string;
  alreadyAccepted: boolean;
};

export type AssistedHypothesesResult = {
  suggestions: HypothesisSuggestion[];
  confidence: DiagnosticConfidenceResult;
  confidenceAvailable: boolean;
  confidenceLevel: ConfidenceLevel | null;
};

function isFailureObservation(o: SiteObservation): boolean {
  return (
    o.classification === CLASSIFICATION.CONFIRMED_FAILURE ||
    o.classification === CLASSIFICATION.SUSPECT_PENDING ||
    o.availabilityResult === AVAILABILITY.DOWN ||
    o.availabilityResult === AVAILABILITY.RESTRICTED ||
    o.availabilityResult === AVAILABILITY.TIMEOUT_AMBIGUOUS
  );
}

function isSuccessObservation(o: SiteObservation): boolean {
  return (
    o.classification === CLASSIFICATION.HEALTHY ||
    o.classification === CLASSIFICATION.RECOVERED ||
    o.availabilityResult === AVAILABILITY.UP
  );
}

function failureSignature(o: SiteObservation): string {
  return `${o.availabilityResult}|${o.classification}`;
}

function formatObsSignal(o: SiteObservation): string {
  return `${o.source}/${CHECK_TYPE_AVAILABILITY}: ${o.availabilityResult}/${o.classification} @ ${o.observedAt.toISOString()} (#${o.id})`;
}

/** Prefixo estável gravado em IncidentEvidence.description no aceite. */
export function buildAcceptedHypothesisDescription(
  templateId: HypothesisTemplateId,
  acceptKey: string,
  supportSignals: string[],
): string {
  const body = [
    `${ACCEPTED_HYPOTHESIS_MARKER}|${templateId}|${acceptKey}`,
    MICROCOPY_HYPOTHESES.templates[templateId],
    ...supportSignals.slice(0, 8),
  ].join("\n");
  return body.slice(0, 2000);
}

export function parseAcceptedHypothesisKey(
  description: string,
): { templateId: HypothesisTemplateId; acceptKey: string } | null {
  const first = description.split("\n")[0]?.trim() ?? "";
  const parts = first.split("|");
  if (parts.length < 3 || parts[0] !== ACCEPTED_HYPOTHESIS_MARKER) return null;
  const templateId = parts[1] as HypothesisTemplateId;
  if (
    templateId !== HYPOTHESIS_TEMPLATE.RECURRING_FAILURE &&
    templateId !== HYPOTHESIS_TEMPLATE.SOURCE_DIVERGENCE &&
    templateId !== HYPOTHESIS_TEMPLATE.RECOVERY_AFTER_FAILURE
  ) {
    return null;
  }
  return { templateId, acceptKey: parts.slice(2).join("|") };
}

export function listAcceptedHypothesisKeys(
  evidences: IncidentEvidence[],
): Set<string> {
  const keys = new Set<string>();
  for (const e of evidences) {
    if (!e.isHypothesis || e.removedAt) continue;
    const parsed = parseAcceptedHypothesisKey(e.description);
    if (parsed) keys.add(parsed.acceptKey);
  }
  return keys;
}

function recurringFailureSuggestion(
  items: SiteObservation[],
  accepted: Set<string>,
): HypothesisSuggestion {
  const title =
    MICROCOPY_HYPOTHESES.templates.RECURRING_FAILURE;
  const failures = items
    .filter(isFailureObservation)
    .sort((a, b) => a.observedAt.getTime() - b.observedAt.getTime());

  const bySig = new Map<string, SiteObservation[]>();
  for (const o of failures) {
    const sig = failureSignature(o);
    const list = bySig.get(sig) ?? [];
    list.push(o);
    bySig.set(sig, list);
  }

  let best: SiteObservation[] | null = null;
  for (const group of bySig.values()) {
    const distinctTimes = new Set(group.map((o) => o.observedAt.getTime()));
    if (group.length >= 2 && distinctTimes.size >= 2) {
      if (!best || group.length > best.length) best = group;
    }
  }

  if (!best) {
    return {
      templateId: HYPOTHESIS_TEMPLATE.RECURRING_FAILURE,
      title,
      status: "INSUFFICIENT",
      supportSignals: failures.slice(0, 3).map(formatObsSignal),
      missingSignals: [
        "Duas verificações distintas do mesmo alvo/tipo, em momentos diferentes, com a mesma assinatura de falha.",
      ],
      evidenceRefs: [],
      acceptKey: `${HYPOTHESIS_TEMPLATE.RECURRING_FAILURE}|insufficient`,
      humanCheck:
        "Confirmar se há pelo menos duas falhas iguais em horários distintos na janela do incidente.",
      alreadyAccepted: false,
    };
  }

  const pair = best.slice(0, 2);
  const sig = failureSignature(pair[0]);
  const acceptKey = `${HYPOTHESIS_TEMPLATE.RECURRING_FAILURE}|${CHECK_TYPE_AVAILABILITY}|${sig}|${pair.map((o) => o.id).sort().join(",")}`;
  return {
    templateId: HYPOTHESIS_TEMPLATE.RECURRING_FAILURE,
    title,
    status: "AVAILABLE",
    supportSignals: pair.map(formatObsSignal),
    missingSignals: [],
    evidenceRefs: pair.map((o) => o.id),
    acceptKey,
    humanCheck:
      "Revisar as duas falhas com a mesma assinatura e validar se representam recorrência real (não reprocessamento).",
    alreadyAccepted: accepted.has(acceptKey),
  };
}

function sourceDivergenceSuggestion(
  items: SiteObservation[],
  accepted: Set<string>,
): HypothesisSuggestion {
  const title = MICROCOPY_HYPOTHESES.templates.SOURCE_DIVERGENCE;
  const bySource = new Map<string, SiteObservation[]>();
  for (const o of items) {
    const list = bySource.get(o.source) ?? [];
    list.push(o);
    bySource.set(o.source, list);
  }
  const sources = [...bySource.keys()];

  if (sources.length < 2) {
    return {
      templateId: HYPOTHESIS_TEMPLATE.SOURCE_DIVERGENCE,
      title,
      status: "INSUFFICIENT",
      supportSignals: items.slice(0, 3).map(formatObsSignal),
      missingSignals: [
        "Duas fontes distintas com resultados na janela sobreposta do incidente.",
      ],
      evidenceRefs: [],
      acceptKey: `${HYPOTHESIS_TEMPLATE.SOURCE_DIVERGENCE}|insufficient`,
      humanCheck:
        "Importar ou gerar observações de uma segunda fonte (ex.: LOCAL e SYNTHETIC) na mesma janela.",
      alreadyAccepted: false,
    };
  }

  // Pares incompatíveis: falha em uma fonte × sucesso em outra, com tempos no intervalo do incidente (já filtrado).
  for (let i = 0; i < sources.length; i++) {
    for (let j = i + 1; j < sources.length; j++) {
      const a = bySource.get(sources[i])!;
      const b = bySource.get(sources[j])!;
      const failA = a.find(isFailureObservation);
      const okB = b.find(isSuccessObservation);
      const failB = b.find(isFailureObservation);
      const okA = a.find(isSuccessObservation);

      const pair: SiteObservation[] | null =
        failA && okB ? [failA, okB] : failB && okA ? [failB, okA] : null;
      if (!pair) continue;

      const acceptKey = `${HYPOTHESIS_TEMPLATE.SOURCE_DIVERGENCE}|${CHECK_TYPE_AVAILABILITY}|${sources[i]}+${sources[j]}|${pair
        .map((o) => o.id)
        .sort()
        .join(",")}`;
      return {
        templateId: HYPOTHESIS_TEMPLATE.SOURCE_DIVERGENCE,
        title,
        status: "AVAILABLE",
        supportSignals: pair.map(formatObsSignal),
        missingSignals: [],
        evidenceRefs: pair.map((o) => o.id),
        acceptKey,
        humanCheck:
          "Confrontar as duas fontes no mesmo alvo/tipo e decidir qual resultado prevalece operacionalmente.",
        alreadyAccepted: accepted.has(acceptKey),
      };
    }
  }

  return {
    templateId: HYPOTHESIS_TEMPLATE.SOURCE_DIVERGENCE,
    title,
    status: "INSUFFICIENT",
    supportSignals: items.slice(0, 4).map(formatObsSignal),
    missingSignals: [
      "Resultados incompatíveis (falha × sucesso) entre fontes distintas na mesma janela.",
    ],
    evidenceRefs: [],
    acceptKey: `${HYPOTHESIS_TEMPLATE.SOURCE_DIVERGENCE}|no-conflict`,
    humanCheck:
      "Verificar se as fontes divergem de fato ou apenas repetem o mesmo resultado.",
    alreadyAccepted: false,
  };
}

function recoveryAfterFailureSuggestion(
  items: SiteObservation[],
  accepted: Set<string>,
): HypothesisSuggestion {
  const title =
    MICROCOPY_HYPOTHESES.templates.RECOVERY_AFTER_FAILURE;
  const ordered = [...items].sort(
    (a, b) => a.observedAt.getTime() - b.observedAt.getTime(),
  );

  let failure: SiteObservation | null = null;
  for (const o of ordered) {
    if (!failure && isFailureObservation(o)) {
      failure = o;
      continue;
    }
    if (
      failure &&
      isSuccessObservation(o) &&
      o.observedAt.getTime() > failure.observedAt.getTime()
    ) {
      const acceptKey = `${HYPOTHESIS_TEMPLATE.RECOVERY_AFTER_FAILURE}|${CHECK_TYPE_AVAILABILITY}|${failure.id},${o.id}`;
      return {
        templateId: HYPOTHESIS_TEMPLATE.RECOVERY_AFTER_FAILURE,
        title,
        status: "AVAILABLE",
        supportSignals: [formatObsSignal(failure), formatObsSignal(o)],
        missingSignals: [],
        evidenceRefs: [failure.id, o.id],
        acceptKey,
        humanCheck:
          "Confirmar a ordem temporal falha→sucesso e se a recuperação foi estável.",
        alreadyAccepted: accepted.has(acceptKey),
      };
    }
  }

  return {
    templateId: HYPOTHESIS_TEMPLATE.RECOVERY_AFTER_FAILURE,
    title,
    status: "INSUFFICIENT",
    supportSignals: ordered.slice(0, 3).map(formatObsSignal),
    missingSignals: [
      "Uma falha e um sucesso posterior na mesma verificação/alvo, com horários ordenáveis.",
    ],
    evidenceRefs: [],
    acceptKey: `${HYPOTHESIS_TEMPLATE.RECOVERY_AFTER_FAILURE}|insufficient`,
    humanCheck:
      "Garantir observações de falha e de recuperação posteriores na janela do incidente.",
    alreadyAccepted: false,
  };
}

/**
 * Confiança avaliável quando há horário de incidente (mesma pré-condição da janela 026).
 * Nível INSUFICIENTE ainda é avaliável; ausência de janela = indisponível.
 */
export function isConfidenceAvailable(view: IncidentDiagnosticView): boolean {
  return view.observations.status !== "NO_INCIDENT_TIME";
}

/**
 * Gera as três sugestões do catálogo fechado (determinístico; sem LLM).
 */
export function computeAssistedHypotheses(
  view: IncidentDiagnosticView,
): AssistedHypothesesResult {
  const confidence = computeDiagnosticConfidence(view);
  const confidenceAvailable = isConfidenceAvailable(view);
  const items =
    view.observations.status === "OK" || view.observations.status === "EMPTY"
      ? view.observations.items
      : [];

  const accepted = listAcceptedHypothesisKeys([
    ...view.evidence.evidences,
    ...view.evidence.hypotheses,
  ]);

  const suggestions: HypothesisSuggestion[] = [
    recurringFailureSuggestion(items, accepted),
    sourceDivergenceSuggestion(items, accepted),
    recoveryAfterFailureSuggestion(items, accepted),
  ];

  return {
    suggestions,
    confidence,
    confidenceAvailable,
    confidenceLevel: confidenceAvailable ? confidence.level : null,
  };
}

export function canAcceptHypothesis(
  suggestion: HypothesisSuggestion,
  confidenceAvailable: boolean,
): boolean {
  if (suggestion.alreadyAccepted) return false;
  if (suggestion.status !== "AVAILABLE") return false;
  if (!confidenceAvailable) return false;
  // Exigir sinais mínimos mesmo com confiança alta — já coberto por status.
  // Bloquear só quando confiança não puder ser avaliada.
  void CONFIDENCE_LEVEL;
  return true;
}
