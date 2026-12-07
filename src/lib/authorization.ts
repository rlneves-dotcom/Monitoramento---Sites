import type { Membership, Prisma, Site } from "@prisma/client";
import { prisma } from "@/lib/db";
import { requireMembership } from "@/lib/org";

export const AUTH_STATUS = {
  DECLARED: "DECLARED",
  PENDING_REVIEW: "PENDING_REVIEW",
  APPROVED: "APPROVED",
  REJECTED: "REJECTED",
  REVOKED: "REVOKED",
} as const;

export type AuthStatus = (typeof AUTH_STATUS)[keyof typeof AUTH_STATUS];

export const AUTH_ACTION = {
  REQUEST: "REQUEST",
  APPROVE: "APPROVE",
  REJECT: "REJECT",
  REVOKE: "REVOKE",
  DOMAIN_CHANGE_RESET: "DOMAIN_CHANGE_RESET",
  EXPIRE: "EXPIRE",
} as const;

export const PENDING_REVIEW_DAYS = 30;

export const MICROCOPY_AUTH = {
  statusDeclared: "Autorização declarada — ainda não verificada",
  statusPending: "Validação pendente",
  statusExpired: "Solicitação expirada",
  statusApproved: "Autorização validada",
  statusRejected: "Autorização não validada",
  statusRevoked: "Autorização revogada",
  monitoringNotStarted: "O monitoramento não foi iniciado.",
  validationNeeded:
    "A autorização ainda precisa ser validada. Nenhuma verificação será iniciada.",
  eligibilityNote:
    "A validação se limita ao hostname e ao escopo analisados. Esta análise não garante titularidade jurídica.",
  requestAction: "Solicitar validação",
  viewDetails: "Ver detalhes",
  soloPending:
    "Aguardando um analista elegível na organização (responsável distinto do solicitante).",
  evidenceRequired: "Informe nota e referência de evidência (até 200 caracteres).",
  selfApproveBlocked: "Quem solicitou não pode aprovar ou rejeitar o próprio pedido.",
  notReviewer: "Somente owner ou reviewer da organização podem decidir.",
  requestExpired: "Solicitação expirada. Você pode solicitar novamente.",
  revokeConfirm:
    "Revogar a autorização deste site? Ele deixará de estar elegível para monitoramento futuro.",
} as const;

type Tx = Prisma.TransactionClient;

export function verifiedFromStatus(status: string): boolean {
  return status === AUTH_STATUS.APPROVED;
}

export function isPendingExpired(
  site: Pick<Site, "authorizationStatus" | "requestedAt">,
  now: Date = new Date(),
): boolean {
  if (site.authorizationStatus !== AUTH_STATUS.PENDING_REVIEW) return false;
  if (!site.requestedAt) return false;
  const deadline = new Date(site.requestedAt.getTime());
  deadline.setUTCDate(deadline.getUTCDate() + PENDING_REVIEW_DAYS);
  return now.getTime() >= deadline.getTime();
}

export function authorizationStatusLabel(
  site: Pick<Site, "authorizationStatus" | "requestedAt" | "expiredReconciledAt">,
  now: Date = new Date(),
): string {
  if (
    site.authorizationStatus === AUTH_STATUS.PENDING_REVIEW &&
    isPendingExpired(site, now)
  ) {
    return MICROCOPY_AUTH.statusExpired;
  }
  switch (site.authorizationStatus) {
    case AUTH_STATUS.PENDING_REVIEW:
      return MICROCOPY_AUTH.statusPending;
    case AUTH_STATUS.APPROVED:
      return MICROCOPY_AUTH.statusApproved;
    case AUTH_STATUS.REJECTED:
      return MICROCOPY_AUTH.statusRejected;
    case AUTH_STATUS.REVOKED:
      return MICROCOPY_AUTH.statusRevoked;
    default:
      return MICROCOPY_AUTH.statusDeclared;
  }
}

export function canRequestValidation(
  site: Pick<Site, "authorizationStatus" | "requestedAt">,
  now: Date = new Date(),
): boolean {
  if (site.authorizationStatus === AUTH_STATUS.DECLARED) return true;
  if (site.authorizationStatus === AUTH_STATUS.REJECTED) return true;
  if (site.authorizationStatus === AUTH_STATUS.REVOKED) return true;
  if (
    site.authorizationStatus === AUTH_STATUS.PENDING_REVIEW &&
    isPendingExpired(site, now)
  ) {
    return true;
  }
  return false;
}

export function isReviewerRole(role: string): boolean {
  return role === "owner" || role === "reviewer";
}

export function canViewEvidence(role: string): boolean {
  return isReviewerRole(role);
}

async function writeEvent(
  tx: Tx,
  input: {
    siteId: string;
    organizationId: string;
    actorUserId: string;
    action: string;
    note?: string | null;
    evidenceRef?: string | null;
    fromStatus?: string | null;
    toStatus?: string | null;
  },
) {
  await tx.authorizationEvent.create({
    data: {
      siteId: input.siteId,
      organizationId: input.organizationId,
      actorUserId: input.actorUserId,
      action: input.action,
      note: input.note ?? null,
      evidenceRef: input.evidenceRef ?? null,
      fromStatus: input.fromStatus ?? null,
      toStatus: input.toStatus ?? null,
    },
  });
}

/** Registra EXPIRE uma única vez na primeira mutação que reconcilia pedido vencido. */
export async function reconcileExpiration(
  tx: Tx,
  site: Site,
  actorUserId: string,
  now: Date = new Date(),
): Promise<Site> {
  if (!isPendingExpired(site, now)) return site;
  if (site.expiredReconciledAt) return site;

  const updated = await tx.site.update({
    where: { id: site.id },
    data: { expiredReconciledAt: now },
  });
  await writeEvent(tx, {
    siteId: site.id,
    organizationId: site.organizationId,
    actorUserId,
    action: AUTH_ACTION.EXPIRE,
    fromStatus: site.authorizationStatus,
    toStatus: site.authorizationStatus,
    note: "Pedido reconciliado como expirado (30 dias).",
  });
  return updated;
}

function normalizeEvidence(note: string, evidenceRef: string) {
  const n = note.trim();
  const e = evidenceRef.trim();
  if (n.length < 3 || n.length > 500) {
    throw new Error("AUTH_NOTE_INVALID");
  }
  if (e.length < 1 || e.length > 200) {
    throw new Error("AUTH_EVIDENCE_INVALID");
  }
  return { note: n, evidenceRef: e };
}

export async function requestSiteValidation(
  userId: string,
  organizationId: string,
  siteId: string,
) {
  const membership = await requireMembership(userId, organizationId);

  return prisma.$transaction(async (tx) => {
    let site = await tx.site.findFirst({
      where: { id: siteId, organizationId },
    });
    if (!site) throw new Error("SITE_NOT_FOUND");

    site = await reconcileExpiration(tx, site, userId);

    if (!canRequestValidation(site)) {
      throw new Error("AUTH_REQUEST_NOT_ALLOWED");
    }

    const from = site.authorizationStatus;
    const now = new Date();
    const updated = await tx.site.update({
      where: { id: site.id },
      data: {
        authorizationStatus: AUTH_STATUS.PENDING_REVIEW,
        authorizationVerified: false,
        requestedByUserId: userId,
        requestedAt: now,
        decidedByUserId: null,
        decidedAt: null,
        decisionNote: null,
        evidenceRef: null,
        revokedAt: null,
        expiredReconciledAt: null,
      },
    });
    await writeEvent(tx, {
      siteId: site.id,
      organizationId,
      actorUserId: userId,
      action: AUTH_ACTION.REQUEST,
      fromStatus: from,
      toStatus: AUTH_STATUS.PENDING_REVIEW,
      note: `Solicitado por role=${membership.role}`,
    });
    return updated;
  });
}

export async function decideSiteValidation(
  userId: string,
  organizationId: string,
  siteId: string,
  decision: "APPROVE" | "REJECT",
  note: string,
  evidenceRef: string,
) {
  const membership = await requireMembership(userId, organizationId);
  if (!isReviewerRole(membership.role)) {
    throw new Error("AUTH_NOT_REVIEWER");
  }
  const { note: n, evidenceRef: e } = normalizeEvidence(note, evidenceRef);

  const outcome = await prisma.$transaction(async (tx) => {
    let site = await tx.site.findFirst({
      where: { id: siteId, organizationId },
    });
    if (!site) throw new Error("SITE_NOT_FOUND");

    site = await reconcileExpiration(tx, site, userId);

    if (site.authorizationStatus !== AUTH_STATUS.PENDING_REVIEW) {
      throw new Error("AUTH_NOT_PENDING");
    }
    // Expira e commit da reconciliação antes de recusar a decisão (sem rollback).
    if (isPendingExpired(site)) {
      return { kind: "expired" as const };
    }
    if (site.requestedByUserId && site.requestedByUserId === userId) {
      throw new Error("AUTH_SELF_DECIDE");
    }

    const to =
      decision === "APPROVE" ? AUTH_STATUS.APPROVED : AUTH_STATUS.REJECTED;
    const now = new Date();
    const updated = await tx.site.update({
      where: { id: site.id },
      data: {
        authorizationStatus: to,
        authorizationVerified: verifiedFromStatus(to),
        decidedByUserId: userId,
        decidedAt: now,
        decisionNote: n,
        evidenceRef: e,
      },
    });
    await writeEvent(tx, {
      siteId: site.id,
      organizationId,
      actorUserId: userId,
      action: decision === "APPROVE" ? AUTH_ACTION.APPROVE : AUTH_ACTION.REJECT,
      note: n,
      evidenceRef: e,
      fromStatus: AUTH_STATUS.PENDING_REVIEW,
      toStatus: to,
    });
    return { kind: "ok" as const, site: updated };
  });

  if (outcome.kind === "expired") {
    throw new Error("AUTH_REQUEST_EXPIRED");
  }
  return outcome.site;
}

export async function revokeSiteAuthorization(
  userId: string,
  organizationId: string,
  siteId: string,
  reason: string,
) {
  const membership = await requireMembership(userId, organizationId);
  if (!isReviewerRole(membership.role)) {
    throw new Error("AUTH_NOT_REVIEWER");
  }
  const note = reason.trim();
  if (note.length < 3 || note.length > 500) {
    throw new Error("AUTH_NOTE_INVALID");
  }

  return prisma.$transaction(async (tx) => {
    let site = await tx.site.findFirst({
      where: { id: siteId, organizationId },
    });
    if (!site) throw new Error("SITE_NOT_FOUND");
    site = await reconcileExpiration(tx, site, userId);

    if (site.authorizationStatus !== AUTH_STATUS.APPROVED) {
      throw new Error("AUTH_NOT_APPROVED");
    }

    const now = new Date();
    const updated = await tx.site.update({
      where: { id: site.id },
      data: {
        authorizationStatus: AUTH_STATUS.REVOKED,
        authorizationVerified: false,
        revokedAt: now,
        decidedByUserId: userId,
        decidedAt: now,
        decisionNote: note,
      },
    });
    await writeEvent(tx, {
      siteId: site.id,
      organizationId,
      actorUserId: userId,
      action: AUTH_ACTION.REVOKE,
      note,
      fromStatus: AUTH_STATUS.APPROVED,
      toStatus: AUTH_STATUS.REVOKED,
    });
    return updated;
  });
}

export async function getSiteForUser(
  userId: string,
  organizationId: string,
  siteId: string,
): Promise<{ site: Site; membership: Membership }> {
  const membership = await requireMembership(userId, organizationId);
  const site = await prisma.site.findFirst({
    where: { id: siteId, organizationId },
  });
  if (!site) throw new Error("SITE_NOT_FOUND");
  return { site, membership };
}

export function authErrorMessage(code: string): string {
  switch (code) {
    case "AUTH_REQUEST_NOT_ALLOWED":
      return "Não é possível solicitar validação neste estado.";
    case "AUTH_NOT_REVIEWER":
      return MICROCOPY_AUTH.notReviewer;
    case "AUTH_SELF_DECIDE":
      return MICROCOPY_AUTH.selfApproveBlocked;
    case "AUTH_NOT_PENDING":
      return "Não há solicitação pendente para decidir.";
    case "AUTH_REQUEST_EXPIRED":
      return MICROCOPY_AUTH.requestExpired;
    case "AUTH_NOT_APPROVED":
      return "Somente autorizações validadas podem ser revogadas.";
    case "AUTH_NOTE_INVALID":
    case "AUTH_EVIDENCE_INVALID":
      return MICROCOPY_AUTH.evidenceRequired;
    default:
      return "";
  }
}
