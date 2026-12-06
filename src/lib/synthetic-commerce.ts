import type {
  SyntheticCommerceJourney,
  SyntheticCommerceStep,
  SyntheticCommerceStepResult,
} from "@prisma/client";
import { prisma } from "@/lib/db";
import { requireMembership } from "@/lib/org";

export const JOURNEY_MAX_PER_SITE = 10;
export const STEP_MAX_PER_JOURNEY = 10;
export const STEP_MIN_PER_JOURNEY = 1;
export const LABEL_MAX_CHARS = 80;

export const STEP_RESULT = {
  PASSED: "PASSOU",
  FAILED: "FALHOU",
  UNEVALUATED: "NAO_AVALIADA",
} as const;

export type StepResultCode =
  (typeof STEP_RESULT)[keyof typeof STEP_RESULT];

export const MICROCOPY_COMMERCE = {
  title: "Fluxos comerciais simulados",
  hint: "Jornadas sintéticas locais — sem transação real, credenciais, URL externa ou rede.",
  createJourney: "Criar jornada",
  journeyLabel: "Nome da jornada",
  addStep: "Adicionar etapa",
  stepLabel: "Nome da etapa",
  expected: "Valor esperado (sintético)",
  observed: "Valor observado (sintético)",
  evaluate: "Avaliar jornada",
  results: "Resultados recentes",
  passed: "Passou",
  failed: "Falhou",
  unevaluated: "Não avaliada",
  simulation: "Simulação — não é pagamento nem checkout real.",
} as const;

export function looksLikeUrl(value: string): boolean {
  return /^https?:\/\//i.test(value.trim()) || /^\/\//.test(value.trim());
}

export function looksLikeSecret(value: string): boolean {
  const v = value.trim();
  if (!v) return false;
  if (/(password|passwd|secret|token|api[_-]?key|bearer|authorization)/i.test(v)) {
    return true;
  }
  // padrões comuns de segredo (não registrar o valor rejeitado)
  if (/^sk[_-]/i.test(v)) return true;
  if (/^Bearer\s+\S+/i.test(v)) return true;
  if (/^[A-Za-z0-9_-]{32,}$/.test(v) && /[0-9]/.test(v) && /[A-Za-z]/.test(v)) {
    return true;
  }
  return false;
}

export function validateSyntheticLabel(raw: string): string {
  const label = raw.trim();
  if (!label) throw new Error("LABEL_EMPTY");
  if (label.length > LABEL_MAX_CHARS) throw new Error("LABEL_TOO_LONG");
  if (looksLikeUrl(label) || looksLikeSecret(label)) {
    throw new Error("LABEL_FORBIDDEN");
  }
  return label;
}

export function validateSyntheticValue(raw: string): string {
  const value = raw.trim();
  if (!value) throw new Error("VALUE_EMPTY");
  if (value.length > LABEL_MAX_CHARS) throw new Error("VALUE_TOO_LONG");
  if (looksLikeUrl(value) || looksLikeSecret(value)) {
    throw new Error("VALUE_FORBIDDEN");
  }
  return value;
}

/**
 * Avaliador puro de uma etapa — sem I/O.
 * observed ausente/vazio → NAO_AVALIADA (não registra o raw rejeitado).
 */
export function evaluateSyntheticStep(input: {
  expected: string;
  observed: string | null | undefined;
}): { result: StepResultCode; reason: string; observed: string | null } {
  if (input.observed == null || input.observed.trim() === "") {
    return {
      result: STEP_RESULT.UNEVALUATED,
      reason: "observation_missing",
      observed: null,
    };
  }
  let observed: string;
  try {
    observed = validateSyntheticValue(input.observed);
  } catch {
    return {
      result: STEP_RESULT.UNEVALUATED,
      reason: "observation_rejected",
      observed: null,
    };
  }
  if (observed === input.expected) {
    return {
      result: STEP_RESULT.PASSED,
      reason: "expected_matches_observed",
      observed,
    };
  }
  return {
    result: STEP_RESULT.FAILED,
    reason: "expected_differs_from_observed",
    observed,
  };
}

export function aggregateJourneyResult(
  stepResults: StepResultCode[],
): StepResultCode {
  if (stepResults.length === 0) return STEP_RESULT.UNEVALUATED;
  if (stepResults.some((r) => r === STEP_RESULT.FAILED)) {
    return STEP_RESULT.FAILED;
  }
  if (stepResults.some((r) => r === STEP_RESULT.UNEVALUATED)) {
    return STEP_RESULT.UNEVALUATED;
  }
  return STEP_RESULT.PASSED;
}

export function stepResultLabel(result: string): string {
  if (result === STEP_RESULT.PASSED) return MICROCOPY_COMMERCE.passed;
  if (result === STEP_RESULT.FAILED) return MICROCOPY_COMMERCE.failed;
  return MICROCOPY_COMMERCE.unevaluated;
}

async function requireSiteInOrg(organizationId: string, siteId: string) {
  const site = await prisma.site.findFirst({
    where: { id: siteId, organizationId },
    select: { id: true },
  });
  if (!site) throw new Error("SITE_NOT_FOUND");
  return site;
}

export type JourneyWithSteps = SyntheticCommerceJourney & {
  steps: SyntheticCommerceStep[];
};

export async function listJourneysForSite(
  userId: string,
  organizationId: string,
  siteId: string,
): Promise<JourneyWithSteps[]> {
  await requireMembership(userId, organizationId);
  await requireSiteInOrg(organizationId, siteId);
  return prisma.syntheticCommerceJourney.findMany({
    where: { organizationId, siteId },
    include: { steps: { orderBy: { stepOrder: "asc" } } },
    orderBy: [{ createdAt: "asc" }],
  });
}

export async function createJourney(
  userId: string,
  organizationId: string,
  siteId: string,
  rawLabel: string,
): Promise<SyntheticCommerceJourney> {
  await requireMembership(userId, organizationId);
  await requireSiteInOrg(organizationId, siteId);
  const label = validateSyntheticLabel(rawLabel);
  const count = await prisma.syntheticCommerceJourney.count({
    where: { organizationId, siteId },
  });
  if (count >= JOURNEY_MAX_PER_SITE) throw new Error("JOURNEY_LIMIT");
  return prisma.syntheticCommerceJourney.create({
    data: { organizationId, siteId, label },
  });
}

export async function addStepToJourney(
  userId: string,
  organizationId: string,
  siteId: string,
  journeyId: string,
  input: { label: string; expectedValue: string },
): Promise<SyntheticCommerceStep> {
  await requireMembership(userId, organizationId);
  await requireSiteInOrg(organizationId, siteId);
  const journey = await prisma.syntheticCommerceJourney.findFirst({
    where: { id: journeyId, organizationId, siteId },
  });
  if (!journey) throw new Error("JOURNEY_NOT_FOUND");

  const label = validateSyntheticLabel(input.label);
  const expectedValue = validateSyntheticValue(input.expectedValue);
  const stepCount = await prisma.syntheticCommerceStep.count({
    where: { journeyId, organizationId, siteId },
  });
  if (stepCount >= STEP_MAX_PER_JOURNEY) throw new Error("STEP_LIMIT");

  return prisma.syntheticCommerceStep.create({
    data: {
      journeyId,
      organizationId,
      siteId,
      stepOrder: stepCount + 1,
      label,
      expectedValue,
    },
  });
}

export async function listStepResultsForSite(
  userId: string,
  organizationId: string,
  siteId: string,
  take = 30,
): Promise<SyntheticCommerceStepResult[]> {
  await requireMembership(userId, organizationId);
  await requireSiteInOrg(organizationId, siteId);
  return prisma.syntheticCommerceStepResult.findMany({
    where: { organizationId, siteId },
    orderBy: [{ evaluatedAt: "desc" }, { id: "desc" }],
    take,
  });
}

/**
 * Avalia jornada com mapa stepId → observed (opcional).
 * Não cria incidente; não executa rede.
 */
export async function evaluateJourney(
  userId: string,
  organizationId: string,
  siteId: string,
  journeyId: string,
  observedByStepId: Record<string, string | undefined>,
): Promise<{
  journeyResult: StepResultCode;
  results: SyntheticCommerceStepResult[];
}> {
  await requireMembership(userId, organizationId);
  await requireSiteInOrg(organizationId, siteId);
  const journey = await prisma.syntheticCommerceJourney.findFirst({
    where: { id: journeyId, organizationId, siteId },
    include: { steps: { orderBy: { stepOrder: "asc" } } },
  });
  if (!journey) throw new Error("JOURNEY_NOT_FOUND");
  if (journey.steps.length < STEP_MIN_PER_JOURNEY) {
    throw new Error("JOURNEY_NO_STEPS");
  }

  const evaluated = journey.steps.map((step) => {
    const raw = observedByStepId[step.id];
    const ev = evaluateSyntheticStep({
      expected: step.expectedValue,
      observed: raw,
    });
    return { step, ...ev };
  });

  const journeyResult = aggregateJourneyResult(
    evaluated.map((e) => e.result),
  );

  const results: SyntheticCommerceStepResult[] = [];
  for (const item of evaluated) {
    const row = await prisma.syntheticCommerceStepResult.create({
      data: {
        organizationId,
        siteId,
        journeyId,
        stepId: item.step.id,
        expected: item.step.expectedValue,
        observed: item.observed,
        result: item.result,
        reason: item.reason,
        journeyResult,
      },
    });
    results.push(row);
  }

  return { journeyResult, results };
}
