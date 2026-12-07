import type { Site } from "@prisma/client";
import { AUTH_STATUS } from "@/lib/authorization";
import { CLASSIFICATION } from "@/lib/health";
import type { SiteHealthSummary } from "@/lib/health";
import { getSiteForUser } from "@/lib/authorization";
import { prisma } from "@/lib/db";
import { getSiteHealthSummary } from "@/lib/health";
import {
  isOrgAdministrator,
  requireOrgAdministrator,
} from "@/lib/managerial-report";
import { requireMembership } from "@/lib/org";
import { getOrgPlanView, type OrgPlanView } from "@/lib/plans";
import { getEffectiveRetentionPolicy } from "@/lib/retention-policy";
import { getOrgUsageView, type OrgUsageView } from "@/lib/usage";

export const PILOT_VERDICT = {
  CONTINUE: "CONTINUE",
  ADJUST: "ADJUST",
  STOP: "STOP",
} as const;

export type PilotHumanVerdictCode =
  (typeof PILOT_VERDICT)[keyof typeof PILOT_VERDICT];

export const PILOT_VERDICT_PAGE_SIZE = 50;
export const PILOT_VERDICT_NOTE_MAX = 500;
export const PILOT_VERDICT_TZ = "America/Sao_Paulo" as const;

export const MICROCOPY_PILOT = {
  title: "Validação de piloto",
  support:
    "Este checklist apoia a decisão humana sobre o piloto. Nenhuma ação de publicação ou provisionamento é executada por aqui.",
  verdictLabel: "Veredito humano",
  verdictNone: "Nenhum veredito registrado ainda",
  verdictContinue: "Seguir",
  verdictAdjust: "Ajustar",
  verdictStop: "Encerrar",
  noteLabel: "Nota (opcional, até 500 caracteres)",
  noteHint: "Texto simples. Não dispara publicação nem mudanças operacionais.",
  historyTitle: "Histórico de vereditos",
  historyEmpty: "Sem registros persistidos neste site.",
  historyMore: "Exibindo os 50 mais recentes.",
  submit: "Registrar veredito",
  adminOnly: "Somente administradores da organização podem registrar.",
  recordedOk: "Veredito humano registrado.",
  itemOnboarding: "Onboarding",
  itemHealth: "Saúde",
  itemPlanUsage: "Plano e consumo",
  itemRetention: "Retenção",
  stateBlocked: "Bloqueado",
  stateUnavailable: "Indisponível",
  statePending: "Pendente",
  stateOk: "Ok",
  tzLabel: "America/Sao_Paulo",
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

export type PilotHumanVerdictView = {
  id: string;
  organizationId: string;
  siteId: string;
  createdByUserId: string;
  authorEmail: string | null;
  verdict: PilotHumanVerdictCode;
  note: string | null;
  createdAt: Date;
};

export type PilotHumanVerdictList = {
  items: PilotHumanVerdictView[];
  hasMore: boolean;
  limit: number;
};

export type PilotValidationView = {
  organizationId: string;
  siteId: string;
  items: PilotCheckItem[];
  verdicts: PilotHumanVerdictList;
  canRecord: boolean;
};

export function parsePilotVerdict(raw: string): PilotHumanVerdictCode {
  const v = raw.trim().toUpperCase();
  if (v === PILOT_VERDICT.CONTINUE) return PILOT_VERDICT.CONTINUE;
  if (v === PILOT_VERDICT.ADJUST) return PILOT_VERDICT.ADJUST;
  if (v === PILOT_VERDICT.STOP) return PILOT_VERDICT.STOP;
  throw new Error("VERDICT_INVALID");
}

export function normalizePilotVerdictNote(raw: string): string | null {
  const trimmed = raw.trim();
  if (!trimmed) return null;
  if (trimmed.length > PILOT_VERDICT_NOTE_MAX) {
    throw new Error("NOTE_TOO_LONG");
  }
  return trimmed;
}

/** Flash de UI para `?ok=pilot_verdict_recorded` (fora de `"use server"`). */
export function pilotVerdictFlash(ok: string | undefined): string | null {
  if (ok === "pilot_verdict_recorded") return MICROCOPY_PILOT.recordedOk;
  return null;
}

export function formatPilotVerdictAt(at: Date): string {
  return `${at.toLocaleString("pt-BR", {
    timeZone: PILOT_VERDICT_TZ,
    dateStyle: "short",
    timeStyle: "medium",
  })} (${MICROCOPY_PILOT.tzLabel})`;
}

export function labelPilotVerdict(code: PilotHumanVerdictCode): string {
  switch (code) {
    case PILOT_VERDICT.CONTINUE:
      return MICROCOPY_PILOT.verdictContinue;
    case PILOT_VERDICT.ADJUST:
      return MICROCOPY_PILOT.verdictAdjust;
    case PILOT_VERDICT.STOP:
      return MICROCOPY_PILOT.verdictStop;
  }
}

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
  verdicts?: PilotHumanVerdictList;
  canRecord?: boolean;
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
    verdicts: input.verdicts ?? {
      items: [],
      hasMore: false,
      limit: PILOT_VERDICT_PAGE_SIZE,
    },
    canRecord: input.canRecord ?? false,
  };
}

/**
 * Lista append-only (mais recentes primeiro), máx. 50, sem expiração.
 * Leitura: membership autenticado com site no escopo da org.
 */
export async function listPilotHumanVerdicts(
  userId: string,
  organizationId: string,
  siteId: string,
): Promise<PilotHumanVerdictList> {
  await requireMembership(userId, organizationId);
  const site = await prisma.site.findFirst({
    where: { id: siteId, organizationId },
    select: { id: true },
  });
  if (!site) throw new Error("SITE_NOT_FOUND");

  const rows = await prisma.pilotHumanVerdict.findMany({
    where: { organizationId, siteId },
    orderBy: [{ createdAt: "desc" }, { id: "desc" }],
    take: PILOT_VERDICT_PAGE_SIZE + 1,
  });
  const hasMore = rows.length > PILOT_VERDICT_PAGE_SIZE;
  const page = hasMore ? rows.slice(0, PILOT_VERDICT_PAGE_SIZE) : rows;
  const authorIds = [...new Set(page.map((r) => r.createdByUserId))];
  const authors =
    authorIds.length === 0
      ? []
      : await prisma.user.findMany({
          where: { id: { in: authorIds } },
          select: { id: true, email: true },
        });
  const emailById = new Map(authors.map((a) => [a.id, a.email]));

  return {
    items: page.map((r) => ({
      id: r.id,
      organizationId: r.organizationId,
      siteId: r.siteId,
      createdByUserId: r.createdByUserId,
      authorEmail: emailById.get(r.createdByUserId) ?? null,
      verdict: parsePilotVerdict(r.verdict),
      note: r.note,
      createdAt: r.createdAt,
    })),
    hasMore,
    limit: PILOT_VERDICT_PAGE_SIZE,
  };
}

/**
 * Registro append-only. Admin (owner) + site no escopo.
 * Sem efeitos operacionais (deploy, rede, CreateAgent, etc.).
 */
export async function recordPilotHumanVerdict(
  userId: string,
  organizationId: string,
  siteId: string,
  verdictRaw: string,
  noteRaw: string,
) {
  await requireOrgAdministrator(userId, organizationId);
  const site = await prisma.site.findFirst({
    where: { id: siteId, organizationId },
    select: { id: true },
  });
  if (!site) throw new Error("SITE_NOT_FOUND");

  const verdict = parsePilotVerdict(verdictRaw);
  const note = normalizePilotVerdictNote(noteRaw);

  return prisma.pilotHumanVerdict.create({
    data: {
      organizationId,
      siteId,
      createdByUserId: userId,
      verdict,
      note,
    },
  });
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

  let verdicts: PilotHumanVerdictList = {
    items: [],
    hasMore: false,
    limit: PILOT_VERDICT_PAGE_SIZE,
  };
  let canRecord = false;
  try {
    const membership = await requireMembership(userId, organizationId);
    canRecord = isOrgAdministrator(membership.role);
    verdicts = await listPilotHumanVerdicts(userId, organizationId, siteId);
  } catch {
    // leitura de histórico falhou — checklist segue; sem vereditos
  }

  return buildPilotValidationView({
    organizationId,
    siteId,
    onboarding: evaluateOnboardingCheck(site, siteFailed),
    health: evaluateHealthCheck(health, healthFailed),
    planUsage: evaluatePlanUsageCheck(plan, usage, planFailed, usageFailed),
    retention: evaluateRetentionCheck(retentionOk, retentionFailed),
    verdicts,
    canRecord,
  });
}
