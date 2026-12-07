import type { MaintenanceRecommendation, SiteIncident } from "@prisma/client";
import { isReviewerRole } from "@/lib/authorization";
import { prisma } from "@/lib/db";
import { requireMembership } from "@/lib/org";
import { looksLikeSecret, looksLikeUrl } from "@/lib/synthetic-commerce";

export const REC_TEXT_SHORT = 120;
export const REC_TEXT_MED = 500;
export const REC_TEXT_LONG = 2000;
export const REC_SIGNAL_SOURCE_MAX = 200;
export const REC_MAX_ACTIVE_PER_SITE = 50;

export const REC_STATUS = {
  RASCUNHO: "RASCUNHO",
  EVIDENCIA_INSUFICIENTE: "EVIDENCIA_INSUFICIENTE",
  EM_REVISAO: "EM_REVISAO",
  APROVADA: "APROVADA",
  REJEITADA: "REJEITADA",
  EM_ACOMPANHAMENTO: "EM_ACOMPANHAMENTO",
  ENCERRADA: "ENCERRADA",
} as const;

export type RecStatus = (typeof REC_STATUS)[keyof typeof REC_STATUS];

export const REC_CONFIDENCE = {
  BAIXA: "BAIXA",
  MEDIA: "MEDIA",
  ALTA: "ALTA",
} as const;

export type RecConfidence =
  (typeof REC_CONFIDENCE)[keyof typeof REC_CONFIDENCE];

export const REC_IMPACT = {
  BAIXO: "BAIXO",
  MODERADO: "MODERADO",
  ALTO: "ALTO",
  INDETERMINADO: "INDETERMINADO",
} as const;

export type RecImpact = (typeof REC_IMPACT)[keyof typeof REC_IMPACT];

export const MICROCOPY_REC = {
  title: "Recomendações de manutenção",
  hint: "Registro manual de propostas de correção. Aprovação da recomendação ≠ alteração aplicada. Sem execução automática, patch, PR ou deploy pelo produto.",
  empty: "Nenhuma recomendação ativa neste site.",
  create: "Registrar recomendação",
  submit: "Enviar para revisão",
  approve: "Aprovar",
  reject: "Rejeitar",
  returnDraft: "Devolver a rascunho",
  startFollowUp: "Iniciar acompanhamento",
  addFollowUp: "Registrar observação de acompanhamento",
  close: "Encerrar",
  approvalNote:
    "A aprovação trata da recomendação registrada, não da execução da mudança.",
  followUpNote: "Acompanhamento é registro manual do resultado observado.",
  insufficient: "Evidência insuficiente",
} as const;

export type FollowUpEntry = {
  at: string;
  byUserId: string;
  note: string;
};

export type RecInput = {
  title: string;
  proposedAction: string;
  signalSource: string;
  signalReference: string;
  signalObservedAt: Date;
  signalJustification: string;
  confidence: string;
  confidenceJustification: string;
  impact: string;
  impactScope: string;
  impactJustification: string;
  forceInsufficient?: boolean;
};

function forbidden(value: string): boolean {
  if (looksLikeUrl(value) || looksLikeSecret(value)) return true;
  if (/https?:\/\//i.test(value) || /\/\/[^\s]+/i.test(value)) return true;
  return false;
}

function trimText(
  raw: string,
  max: number,
  emptyCode: string,
  longCode: string,
): string {
  const v = raw.trim().replace(/\s+/g, " ");
  if (!v) throw new Error(emptyCode);
  if (v.length > max) throw new Error(longCode);
  if (forbidden(v)) throw new Error("TEXT_FORBIDDEN");
  return v;
}

export function parseRecConfidence(raw: string): RecConfidence {
  if (raw === REC_CONFIDENCE.BAIXA) return REC_CONFIDENCE.BAIXA;
  if (raw === REC_CONFIDENCE.MEDIA) return REC_CONFIDENCE.MEDIA;
  if (raw === REC_CONFIDENCE.ALTA) return REC_CONFIDENCE.ALTA;
  throw new Error("CONFIDENCE_INVALID");
}

export function parseRecImpact(raw: string): RecImpact {
  if (raw === REC_IMPACT.BAIXO) return REC_IMPACT.BAIXO;
  if (raw === REC_IMPACT.MODERADO) return REC_IMPACT.MODERADO;
  if (raw === REC_IMPACT.ALTO) return REC_IMPACT.ALTO;
  if (raw === REC_IMPACT.INDETERMINADO) return REC_IMPACT.INDETERMINADO;
  throw new Error("IMPACT_INVALID");
}

export function parseFollowUpLog(raw: string): FollowUpEntry[] {
  try {
    const parsed = JSON.parse(raw) as unknown;
    if (!Array.isArray(parsed)) return [];
    return parsed.filter(
      (e): e is FollowUpEntry =>
        !!e &&
        typeof e === "object" &&
        typeof (e as FollowUpEntry).at === "string" &&
        typeof (e as FollowUpEntry).byUserId === "string" &&
        typeof (e as FollowUpEntry).note === "string",
    );
  } catch {
    return [];
  }
}

export function hasMinimumVerifiableSignal(input: {
  signalSource: string;
  signalReference: string;
  signalObservedAt: Date | null;
  proposedAction: string;
  signalJustification: string;
}): boolean {
  return (
    Boolean(input.signalSource?.trim()) &&
    Boolean(input.signalReference?.trim()) &&
    Boolean(input.proposedAction?.trim()) &&
    Boolean(input.signalJustification?.trim()) &&
    !!input.signalObservedAt &&
    !Number.isNaN(input.signalObservedAt.getTime())
  );
}

/**
 * Confiança baixa ou evidência ausente/incompleta → fora do fluxo de aprovação.
 */
export function resolveInitialStatus(
  confidence: RecConfidence,
  hasMinSignal: boolean,
  forceInsufficient = false,
): RecStatus {
  if (
    forceInsufficient ||
    confidence === REC_CONFIDENCE.BAIXA ||
    !hasMinSignal
  ) {
    return REC_STATUS.EVIDENCIA_INSUFICIENTE;
  }
  return REC_STATUS.RASCUNHO;
}

export function canSubmitForReview(
  status: string,
  confidence: RecConfidence,
  hasMinSignal: boolean,
): boolean {
  if (
    status !== REC_STATUS.RASCUNHO &&
    status !== REC_STATUS.EVIDENCIA_INSUFICIENTE
  ) {
    return false;
  }
  if (!hasMinSignal) return false;
  return (
    confidence === REC_CONFIDENCE.MEDIA || confidence === REC_CONFIDENCE.ALTA
  );
}

export function canReviewTransition(
  from: string,
  to: RecStatus,
): boolean {
  if (from !== REC_STATUS.EM_REVISAO) return false;
  return (
    to === REC_STATUS.APROVADA ||
    to === REC_STATUS.REJEITADA ||
    to === REC_STATUS.RASCUNHO
  );
}

export function statusLabel(status: string): string {
  switch (status) {
    case REC_STATUS.RASCUNHO:
      return "Rascunho";
    case REC_STATUS.EVIDENCIA_INSUFICIENTE:
      return MICROCOPY_REC.insufficient;
    case REC_STATUS.EM_REVISAO:
      return "Em revisão";
    case REC_STATUS.APROVADA:
      return "Aprovada";
    case REC_STATUS.REJEITADA:
      return "Rejeitada";
    case REC_STATUS.EM_ACOMPANHAMENTO:
      return "Em acompanhamento";
    case REC_STATUS.ENCERRADA:
      return "Encerrada";
    default:
      return status;
  }
}

function normalizeInput(input: RecInput) {
  const title = trimText(input.title, REC_TEXT_SHORT, "TITLE_EMPTY", "TITLE_TOO_LONG");
  const proposedAction = trimText(
    input.proposedAction,
    REC_TEXT_LONG,
    "ACTION_EMPTY",
    "ACTION_TOO_LONG",
  );
  const signalSource = trimText(
    input.signalSource,
    REC_SIGNAL_SOURCE_MAX,
    "SIGNAL_SOURCE_EMPTY",
    "SIGNAL_SOURCE_TOO_LONG",
  );
  const signalReference = trimText(
    input.signalReference,
    REC_TEXT_MED,
    "SIGNAL_REF_EMPTY",
    "SIGNAL_REF_TOO_LONG",
  );
  if (
    !input.signalObservedAt ||
    Number.isNaN(input.signalObservedAt.getTime())
  ) {
    throw new Error("SIGNAL_DATE_INVALID");
  }
  const signalJustification = trimText(
    input.signalJustification,
    REC_TEXT_LONG,
    "SIGNAL_JUST_EMPTY",
    "SIGNAL_JUST_TOO_LONG",
  );
  const confidence = parseRecConfidence(input.confidence);
  const confidenceJustification = trimText(
    input.confidenceJustification,
    REC_TEXT_LONG,
    "CONF_JUST_EMPTY",
    "CONF_JUST_TOO_LONG",
  );
  const impact = parseRecImpact(input.impact);
  const impactScope = trimText(
    input.impactScope,
    REC_TEXT_MED,
    "IMPACT_SCOPE_EMPTY",
    "IMPACT_SCOPE_TOO_LONG",
  );
  const impactJustification = trimText(
    input.impactJustification,
    REC_TEXT_LONG,
    "IMPACT_JUST_EMPTY",
    "IMPACT_JUST_TOO_LONG",
  );
  return {
    title,
    proposedAction,
    signalSource,
    signalReference,
    signalObservedAt: input.signalObservedAt,
    signalJustification,
    confidence,
    confidenceJustification,
    impact,
    impactScope,
    impactJustification,
  };
}

async function requireSiteIncident(
  organizationId: string,
  siteId: string,
  incidentId: string,
): Promise<SiteIncident> {
  const incident = await prisma.siteIncident.findFirst({
    where: { id: incidentId, organizationId, siteId },
  });
  if (!incident) throw new Error("INCIDENT_NOT_FOUND");
  return incident;
}

export async function listRecommendationsForSite(
  userId: string,
  organizationId: string,
  siteId: string,
): Promise<MaintenanceRecommendation[]> {
  await requireMembership(userId, organizationId);
  const site = await prisma.site.findFirst({
    where: { id: siteId, organizationId },
    select: { id: true },
  });
  if (!site) throw new Error("SITE_NOT_FOUND");
  return prisma.maintenanceRecommendation.findMany({
    where: { organizationId, siteId, removedAt: null },
    orderBy: [{ createdAt: "desc" }, { id: "desc" }],
  });
}

export async function createMaintenanceRecommendation(
  userId: string,
  organizationId: string,
  siteId: string,
  incidentId: string,
  input: RecInput,
): Promise<MaintenanceRecommendation> {
  await requireMembership(userId, organizationId);
  await requireSiteIncident(organizationId, siteId, incidentId);

  const active = await prisma.maintenanceRecommendation.count({
    where: { organizationId, siteId, removedAt: null },
  });
  if (active >= REC_MAX_ACTIVE_PER_SITE) throw new Error("REC_LIMIT");

  const data = normalizeInput(input);
  const hasMin = hasMinimumVerifiableSignal(data);
  const status = resolveInitialStatus(
    data.confidence,
    hasMin,
    Boolean(input.forceInsufficient),
  );

  return prisma.maintenanceRecommendation.create({
    data: {
      organizationId,
      siteId,
      incidentId,
      ...data,
      status,
      createdByUserId: userId,
      updatedByUserId: userId,
      followUpLog: "[]",
    },
  });
}

export async function updateMaintenanceRecommendation(
  userId: string,
  organizationId: string,
  siteId: string,
  recommendationId: string,
  input: RecInput,
): Promise<MaintenanceRecommendation> {
  await requireMembership(userId, organizationId);
  const existing = await prisma.maintenanceRecommendation.findFirst({
    where: { id: recommendationId, organizationId, siteId, removedAt: null },
  });
  if (!existing) throw new Error("REC_NOT_FOUND");
  if (existing.status === REC_STATUS.ENCERRADA) {
    throw new Error("REC_CLOSED");
  }

  const data = normalizeInput(input);
  const hasMin = hasMinimumVerifiableSignal(data);
  // Alteração substantiva: recalcula status; pós-submissão/decisão volta a rascunho elegível
  const status = resolveInitialStatus(
    data.confidence,
    hasMin,
    Boolean(input.forceInsufficient),
  );

  return prisma.maintenanceRecommendation.update({
    where: { id: existing.id },
    data: {
      ...data,
      status,
      updatedByUserId: userId,
      reviewNote: null,
      reviewedAt: null,
      reviewedByUserId: null,
    },
  });
}

export async function submitRecommendationForReview(
  userId: string,
  organizationId: string,
  siteId: string,
  recommendationId: string,
): Promise<MaintenanceRecommendation> {
  await requireMembership(userId, organizationId);
  const existing = await prisma.maintenanceRecommendation.findFirst({
    where: { id: recommendationId, organizationId, siteId, removedAt: null },
  });
  if (!existing) throw new Error("REC_NOT_FOUND");

  const confidence = parseRecConfidence(existing.confidence);
  const hasMin = hasMinimumVerifiableSignal(existing);
  if (!canSubmitForReview(existing.status, confidence, hasMin)) {
    throw new Error("SUBMIT_NOT_ALLOWED");
  }

  return prisma.maintenanceRecommendation.update({
    where: { id: existing.id },
    data: {
      status: REC_STATUS.EM_REVISAO,
      updatedByUserId: userId,
    },
  });
}

export async function reviewMaintenanceRecommendation(
  userId: string,
  organizationId: string,
  siteId: string,
  recommendationId: string,
  decision: "APROVADA" | "REJEITADA" | "RASCUNHO",
  reviewNote: string,
): Promise<MaintenanceRecommendation> {
  const membership = await requireMembership(userId, organizationId);
  if (!isReviewerRole(membership.role)) throw new Error("FORBIDDEN_ROLE");

  const existing = await prisma.maintenanceRecommendation.findFirst({
    where: { id: recommendationId, organizationId, siteId, removedAt: null },
  });
  if (!existing) throw new Error("REC_NOT_FOUND");

  const to =
    decision === "APROVADA"
      ? REC_STATUS.APROVADA
      : decision === "REJEITADA"
        ? REC_STATUS.REJEITADA
        : REC_STATUS.RASCUNHO;
  if (!canReviewTransition(existing.status, to)) {
    throw new Error("REVIEW_NOT_ALLOWED");
  }

  const note = trimText(
    reviewNote,
    REC_TEXT_LONG,
    "REVIEW_NOTE_EMPTY",
    "REVIEW_NOTE_TOO_LONG",
  );

  return prisma.maintenanceRecommendation.update({
    where: { id: existing.id },
    data: {
      status: to,
      reviewNote: note,
      reviewedByUserId: userId,
      reviewedAt: new Date(),
      updatedByUserId: userId,
    },
  });
}

export async function startRecommendationFollowUp(
  userId: string,
  organizationId: string,
  siteId: string,
  recommendationId: string,
): Promise<MaintenanceRecommendation> {
  await requireMembership(userId, organizationId);
  const existing = await prisma.maintenanceRecommendation.findFirst({
    where: { id: recommendationId, organizationId, siteId, removedAt: null },
  });
  if (!existing) throw new Error("REC_NOT_FOUND");
  if (existing.status !== REC_STATUS.APROVADA) {
    throw new Error("FOLLOWUP_NOT_ALLOWED");
  }
  return prisma.maintenanceRecommendation.update({
    where: { id: existing.id },
    data: {
      status: REC_STATUS.EM_ACOMPANHAMENTO,
      updatedByUserId: userId,
    },
  });
}

export async function appendRecommendationFollowUp(
  userId: string,
  organizationId: string,
  siteId: string,
  recommendationId: string,
  noteRaw: string,
): Promise<MaintenanceRecommendation> {
  await requireMembership(userId, organizationId);
  const existing = await prisma.maintenanceRecommendation.findFirst({
    where: { id: recommendationId, organizationId, siteId, removedAt: null },
  });
  if (!existing) throw new Error("REC_NOT_FOUND");
  if (existing.status !== REC_STATUS.EM_ACOMPANHAMENTO) {
    throw new Error("FOLLOWUP_NOT_ALLOWED");
  }
  const note = trimText(
    noteRaw,
    REC_TEXT_LONG,
    "FOLLOWUP_EMPTY",
    "FOLLOWUP_TOO_LONG",
  );
  const log = parseFollowUpLog(existing.followUpLog);
  log.push({ at: new Date().toISOString(), byUserId: userId, note });
  return prisma.maintenanceRecommendation.update({
    where: { id: existing.id },
    data: {
      followUpLog: JSON.stringify(log),
      updatedByUserId: userId,
    },
  });
}

export async function closeMaintenanceRecommendation(
  userId: string,
  organizationId: string,
  siteId: string,
  recommendationId: string,
  outcomeNoteRaw: string,
): Promise<MaintenanceRecommendation> {
  await requireMembership(userId, organizationId);
  const existing = await prisma.maintenanceRecommendation.findFirst({
    where: { id: recommendationId, organizationId, siteId, removedAt: null },
  });
  if (!existing) throw new Error("REC_NOT_FOUND");
  if (existing.status !== REC_STATUS.EM_ACOMPANHAMENTO) {
    throw new Error("CLOSE_NOT_ALLOWED");
  }
  const outcomeNote = trimText(
    outcomeNoteRaw,
    REC_TEXT_LONG,
    "OUTCOME_EMPTY",
    "OUTCOME_TOO_LONG",
  );
  return prisma.maintenanceRecommendation.update({
    where: { id: existing.id },
    data: {
      status: REC_STATUS.ENCERRADA,
      outcomeNote,
      updatedByUserId: userId,
    },
  });
}
