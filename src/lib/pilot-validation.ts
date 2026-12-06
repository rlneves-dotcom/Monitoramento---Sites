import type { Site } from "@prisma/client";
import { AUTH_STATUS } from "@/lib/authorization";
import { CLASSIFICATION } from "@/lib/health";
import type { SiteHealthSummary } from "@/lib/health";
import { getSiteForUser } from "@/lib/authorization";
import { getSiteHealthSummary } from "@/lib/health";
import { getOrgPlanView, type OrgPlanView } from "@/lib/plans";
import { getEffectiveRetentionPolicy } from "@/lib/retention-policy";
import { getOrgUsageView, type OrgUsageView } from "@/lib/usage";

export const MICROCOPY_PILOT = {
  title: "Validação de piloto",
  support:
    "Este checklist apoia a decisão humana sobre o piloto. Nenhuma ação de publicação ou provisionamento é executada por aqui.",
  verdictLabel: "Veredito humano (somente nesta sessão)",
  verdictNone: "Sem veredito nesta sessão",
  verdictContinue: "Seguir",
  verdictAdjust: "Ajustar",
  verdictStop: "Encerrar",
  itemOnboarding: "Onboarding",
  itemHealth: "Saúde",
  itemPlanUsage: "Plano e consumo",
  itemRetention: "Retenção",
  stateBlocked: "Bloqueado",
  stateUnavailable: "Indisponível",
  statePending: "Pendente",
  stateOk: "Ok",
} as const;

export type PilotCheckId =
  | "onboarding"
  | "health"
  | "plan_usage"
  | "retention";

export type PilotCheckState =
  | "BLOQUEADO"
  | "INDISPONIVEL"
  | "PENDENTE"
  | "OK";

export type PilotCheckItem = {
  id: PilotCheckId;
  label: string;
  state: PilotCheckState;
};

export type PilotValidationView = {
  organizationId: string;
  siteId: string;
  items: PilotCheckItem[];
};

/**
 * Prioridade: Bloqueado → Indisponível → Pendente → Ok.
 */
export function resolvePilotCheckState(input: {
  blocked?: boolean;
  unavailable?: boolean;
  pending?: boolean;
  ok?: boolean;
}): PilotCheckState {
  if (input.blocked) return "BLOQUEADO";
  if (input.unavailable) return "INDISPONIVEL";
  if (input.pending) return "PENDENTE";
  if (input.ok) return "OK";
  return "PENDENTE";
}

/** Onboarding do site: cadastrado/ativo e não rejeitado/revogado. */
export function evaluateOnboardingCheck(
  site: Pick<Site, "active" | "authorizationStatus"> | null,
  loadFailed: boolean,
): PilotCheckState {
  if (loadFailed || !site) {
    return resolvePilotCheckState({ unavailable: true });
  }
  if (
    site.authorizationStatus === AUTH_STATUS.REJECTED ||
    site.authorizationStatus === AUTH_STATUS.REVOKED
  ) {
    return resolvePilotCheckState({ blocked: true });
  }
  if (!site.active) {
    return resolvePilotCheckState({ pending: true });
  }
  return resolvePilotCheckState({ ok: true });
}

/** Saúde: classificação HEALTHY sem incidente aberto. */
export function evaluateHealthCheck(
  health: SiteHealthSummary | null,
  loadFailed: boolean,
): PilotCheckState {
  if (loadFailed) return resolvePilotCheckState({ unavailable: true });
  if (!health) return resolvePilotCheckState({ unavailable: true });
  if (health.openIncident) {
    return resolvePilotCheckState({ blocked: true });
  }
  const code = health.latest?.classification;
  if (!code) return resolvePilotCheckState({ pending: true });
  if (
    code === CLASSIFICATION.CONFIRMED_FAILURE ||
    code === CLASSIFICATION.SUSPECT_PENDING
  ) {
    return resolvePilotCheckState({ blocked: true });
  }
  if (code === CLASSIFICATION.HEALTHY || code === CLASSIFICATION.RECOVERED) {
    return resolvePilotCheckState({ ok: true });
  }
  return resolvePilotCheckState({ pending: true });
}

/**
 * Plano identificado + consumo legível sem overLimit.
 * Sem leitura de consumo (ex.: não-owner) → Indisponível.
 */
export function evaluatePlanUsageCheck(
  plan: OrgPlanView | null,
  usage: OrgUsageView | null,
  planFailed: boolean,
  usageFailed: boolean,
): PilotCheckState {
  if (planFailed || !plan) {
    return resolvePilotCheckState({ unavailable: true });
  }
  if (!plan.planCode) {
    return resolvePilotCheckState({ pending: true });
  }
  if (plan.overLimit) {
    return resolvePilotCheckState({ blocked: true });
  }
  if (usageFailed || !usage) {
    return resolvePilotCheckState({ unavailable: true });
  }
  return resolvePilotCheckState({ ok: true });
}

/** Retenção: política efetiva identificável (constantes vigentes). */
export function evaluateRetentionCheck(
  hasPolicy: boolean,
  loadFailed: boolean,
): PilotCheckState {
  if (loadFailed) return resolvePilotCheckState({ unavailable: true });
  if (!hasPolicy) return resolvePilotCheckState({ pending: true });
  return resolvePilotCheckState({ ok: true });
}

export function buildPilotValidationView(input: {
  organizationId: string;
  siteId: string;
  onboarding: PilotCheckState;
  health: PilotCheckState;
  planUsage: PilotCheckState;
  retention: PilotCheckState;
}): PilotValidationView {
  return {
    organizationId: input.organizationId,
    siteId: input.siteId,
    items: [
      {
        id: "onboarding",
        label: MICROCOPY_PILOT.itemOnboarding,
        state: input.onboarding,
      },
      {
        id: "health",
        label: MICROCOPY_PILOT.itemHealth,
        state: input.health,
      },
      {
        id: "plan_usage",
        label: MICROCOPY_PILOT.itemPlanUsage,
        state: input.planUsage,
      },
      {
        id: "retention",
        label: MICROCOPY_PILOT.itemRetention,
        state: input.retention,
      },
    ],
  };
}

/**
 * Checklist local — leituras derivadas; sem efeitos colaterais.
 */
export async function getPilotValidationView(
  userId: string,
  organizationId: string,
  siteId: string,
): Promise<PilotValidationView> {
  let site: Site | null = null;
  let siteFailed = false;
  try {
    const result = await getSiteForUser(userId, organizationId, siteId);
    site = result.site;
  } catch {
    siteFailed = true;
  }

  let health: SiteHealthSummary | null = null;
  let healthFailed = false;
  if (site) {
    try {
      health = await getSiteHealthSummary(userId, organizationId, site);
    } catch {
      healthFailed = true;
    }
  } else {
    healthFailed = true;
  }

  let plan: OrgPlanView | null = null;
  let planFailed = false;
  try {
    plan = await getOrgPlanView(userId, organizationId);
  } catch {
    planFailed = true;
  }

  let usage: OrgUsageView | null = null;
  let usageFailed = false;
  try {
    usage = await getOrgUsageView(userId, organizationId);
  } catch {
    usageFailed = true;
  }

  let retentionOk = false;
  let retentionFailed = false;
  try {
    const policy = getEffectiveRetentionPolicy();
    retentionOk = policy.rules.length > 0;
  } catch {
    retentionFailed = true;
  }

  return buildPilotValidationView({
    organizationId,
    siteId,
    onboarding: evaluateOnboardingCheck(site, siteFailed),
    health: evaluateHealthCheck(health, healthFailed),
    planUsage: evaluatePlanUsageCheck(plan, usage, planFailed, usageFailed),
    retention: evaluateRetentionCheck(retentionOk, retentionFailed),
  });
}
