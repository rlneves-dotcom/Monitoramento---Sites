import type { OrganizationInvite, Prisma } from "@prisma/client";
import { prisma } from "@/lib/db";
import { createInviteToken, hashInviteToken } from "@/lib/invite-crypto";
import { requireMembership } from "@/lib/org";

export const INVITE_TTL_HOURS = 168; // 7 dias

export const INVITE_STATUS = {
  PENDING: "PENDING",
  ACCEPTED: "ACCEPTED",
  CANCELLED: "CANCELLED",
  EXPIRED: "EXPIRED",
} as const;

export const MEMBER_EVENT = {
  INVITE_CREATE: "INVITE_CREATE",
  INVITE_ACCEPT: "INVITE_ACCEPT",
  INVITE_CANCEL: "INVITE_CANCEL",
  INVITE_EXPIRE: "INVITE_EXPIRE",
  ASSIGN_REVIEWER: "ASSIGN_REVIEWER",
  REVOKE_REVIEWER: "REVOKE_REVIEWER",
} as const;

export const MICROCOPY_TEAM = {
  soloHint:
    "Convide um revisor para validar autorizações; você não pode aprovar o próprio pedido.",
  inviteCreated: "Convite criado. Copie o código agora — ele não será exibido novamente.",
  inviteAccepted: "Convite aceito. Você agora é revisor nesta organização.",
  inviteCancelled: "Convite cancelado.",
  reviewerAssigned: "Papel de revisor atribuído.",
  reviewerRevoked: "Papel de revisor revogado (permanece como membro).",
  revokeConfirm: "Revogar o papel de revisor desta pessoa?",
  selfGrantBlocked: "Você não pode atribuir privilégios a si mesmo.",
  notOwner: "Somente o owner da organização pode gerenciar a equipe.",
  inviteExpired: "Este convite expirou.",
  inviteInvalid: "Convite inválido ou já utilizado.",
  emailMismatch: "O e-mail da conta não corresponde ao convite.",
  inviteAcceptHint:
    "Se você recebeu um código de convite, aceite em /convite — não é preciso criar organização nem abrir /equipe antes.",
  inviteAcceptCta: "Aceitar convite com código",
} as const;

type Tx = Prisma.TransactionClient;

function normalizeEmail(email: string): string {
  return email.trim().toLowerCase();
}

async function requireOwner(userId: string, organizationId: string) {
  const m = await requireMembership(userId, organizationId);
  if (m.role !== "owner") {
    throw new Error("TEAM_NOT_OWNER");
  }
  return m;
}

async function writeMemberEvent(
  tx: Tx,
  input: {
    organizationId: string;
    actorUserId: string;
    targetUserId?: string | null;
    inviteId?: string | null;
    action: string;
    fromRole?: string | null;
    toRole?: string | null;
    note?: string | null;
  },
) {
  await tx.membershipEvent.create({
    data: {
      organizationId: input.organizationId,
      actorUserId: input.actorUserId,
      targetUserId: input.targetUserId ?? null,
      inviteId: input.inviteId ?? null,
      action: input.action,
      fromRole: input.fromRole ?? null,
      toRole: input.toRole ?? null,
      note: input.note ?? null,
    },
  });
}

export function isInviteExpired(
  invite: Pick<OrganizationInvite, "status" | "expiresAt">,
  now: Date = new Date(),
): boolean {
  if (invite.status !== INVITE_STATUS.PENDING) return false;
  return now.getTime() >= invite.expiresAt.getTime();
}

export async function reconcileInviteExpiration(
  tx: Tx,
  invite: OrganizationInvite,
  actorUserId: string,
  now: Date = new Date(),
): Promise<OrganizationInvite> {
  if (!isInviteExpired(invite, now)) return invite;
  if (invite.expiredReconciledAt && invite.status === INVITE_STATUS.EXPIRED) {
    return invite;
  }
  const updated = await tx.organizationInvite.update({
    where: { id: invite.id },
    data: {
      status: INVITE_STATUS.EXPIRED,
      expiredReconciledAt: now,
    },
  });
  await writeMemberEvent(tx, {
    organizationId: invite.organizationId,
    actorUserId,
    inviteId: invite.id,
    action: MEMBER_EVENT.INVITE_EXPIRE,
    note: "Convite reconciliado como expirado (7 dias).",
  });
  return updated;
}

/** Cria convite PENDING. Retorna token em claro uma única vez (não persistido). */
export async function createReviewerInvite(
  ownerUserId: string,
  organizationId: string,
  email: string,
): Promise<{ invite: OrganizationInvite; token: string }> {
  await requireOwner(ownerUserId, organizationId);
  const emailNormalized = normalizeEmail(email);
  if (!emailNormalized.includes("@") || emailNormalized.length > 254) {
    throw new Error("TEAM_EMAIL_INVALID");
  }

  const owner = await prisma.user.findUniqueOrThrow({ where: { id: ownerUserId } });
  if (normalizeEmail(owner.email) === emailNormalized) {
    throw new Error("TEAM_SELF_INVITE");
  }

  const existingMember = await prisma.membership.findFirst({
    where: {
      organizationId,
      user: { email: emailNormalized },
    },
  });
  if (existingMember?.role === "owner") {
    throw new Error("TEAM_TARGET_IS_OWNER");
  }
  if (existingMember?.role === "reviewer") {
    throw new Error("TEAM_ALREADY_REVIEWER");
  }

  const token = createInviteToken();
  const tokenHash = hashInviteToken(token);
  const expiresAt = new Date(Date.now() + INVITE_TTL_HOURS * 60 * 60 * 1000);

  const invite = await prisma.$transaction(async (tx) => {
    // Cancela outros PENDING do mesmo e-mail nesta org
    const pendings = await tx.organizationInvite.findMany({
      where: {
        organizationId,
        emailNormalized,
        status: INVITE_STATUS.PENDING,
      },
    });
    for (const p of pendings) {
      await tx.organizationInvite.update({
        where: { id: p.id },
        data: { status: INVITE_STATUS.CANCELLED, cancelledAt: new Date() },
      });
      await writeMemberEvent(tx, {
        organizationId,
        actorUserId: ownerUserId,
        inviteId: p.id,
        action: MEMBER_EVENT.INVITE_CANCEL,
        note: "Substituído por novo convite.",
      });
    }

    const created = await tx.organizationInvite.create({
      data: {
        organizationId,
        emailNormalized,
        role: "reviewer",
        tokenHash,
        status: INVITE_STATUS.PENDING,
        invitedByUserId: ownerUserId,
        expiresAt,
      },
    });
    await writeMemberEvent(tx, {
      organizationId,
      actorUserId: ownerUserId,
      inviteId: created.id,
      action: MEMBER_EVENT.INVITE_CREATE,
      toRole: "reviewer",
      note: `Convite para ${emailNormalized}`,
    });
    return created;
  });

  return { invite, token };
}

export async function cancelInvite(
  ownerUserId: string,
  organizationId: string,
  inviteId: string,
) {
  await requireOwner(ownerUserId, organizationId);
  return prisma.$transaction(async (tx) => {
    let invite = await tx.organizationInvite.findFirst({
      where: { id: inviteId, organizationId },
    });
    if (!invite) throw new Error("TEAM_INVITE_NOT_FOUND");
    invite = await reconcileInviteExpiration(tx, invite, ownerUserId);
    if (invite.status !== INVITE_STATUS.PENDING) {
      throw new Error("TEAM_INVITE_NOT_PENDING");
    }
    const updated = await tx.organizationInvite.update({
      where: { id: invite.id },
      data: { status: INVITE_STATUS.CANCELLED, cancelledAt: new Date() },
    });
    await writeMemberEvent(tx, {
      organizationId,
      actorUserId: ownerUserId,
      inviteId: invite.id,
      action: MEMBER_EVENT.INVITE_CANCEL,
    });
    return updated;
  });
}

export async function acceptInvite(userId: string, rawToken: string) {
  const token = rawToken.trim();
  if (!token) throw new Error("TEAM_INVITE_INVALID");
  const tokenHash = hashInviteToken(token);
  const user = await prisma.user.findUniqueOrThrow({ where: { id: userId } });
  const emailNormalized = normalizeEmail(user.email);

  const outcome = await prisma.$transaction(async (tx) => {
    let invite = await tx.organizationInvite.findUnique({ where: { tokenHash } });
    if (!invite) throw new Error("TEAM_INVITE_INVALID");

    invite = await reconcileInviteExpiration(tx, invite, userId);

    if (invite.status === INVITE_STATUS.EXPIRED) {
      return { kind: "expired" as const };
    }
    if (invite.status !== INVITE_STATUS.PENDING) {
      throw new Error("TEAM_INVITE_INVALID");
    }
    if (invite.emailNormalized !== emailNormalized) {
      throw new Error("TEAM_EMAIL_MISMATCH");
    }

    const existing = await tx.membership.findUnique({
      where: {
        userId_organizationId: {
          userId,
          organizationId: invite.organizationId,
        },
      },
    });
    if (existing?.role === "owner") {
      throw new Error("TEAM_TARGET_IS_OWNER");
    }

    const fromRole = existing?.role ?? null;
    if (existing) {
      await tx.membership.update({
        where: { id: existing.id },
        data: { role: "reviewer" },
      });
    } else {
      await tx.membership.create({
        data: {
          userId,
          organizationId: invite.organizationId,
          role: "reviewer",
        },
      });
    }

    const now = new Date();
    await tx.organizationInvite.update({
      where: { id: invite.id },
      data: {
        status: INVITE_STATUS.ACCEPTED,
        acceptedAt: now,
        acceptedByUserId: userId,
      },
    });
    await writeMemberEvent(tx, {
      organizationId: invite.organizationId,
      actorUserId: userId,
      targetUserId: userId,
      inviteId: invite.id,
      action: MEMBER_EVENT.INVITE_ACCEPT,
      fromRole,
      toRole: "reviewer",
    });
    return { kind: "ok" as const, organizationId: invite.organizationId };
  });

  if (outcome.kind === "expired") {
    throw new Error("TEAM_INVITE_EXPIRED");
  }
  return outcome;
}

export async function promoteMemberToReviewer(
  ownerUserId: string,
  organizationId: string,
  targetUserId: string,
) {
  await requireOwner(ownerUserId, organizationId);
  if (ownerUserId === targetUserId) {
    throw new Error("TEAM_SELF_GRANT");
  }

  return prisma.$transaction(async (tx) => {
    const target = await tx.membership.findUnique({
      where: {
        userId_organizationId: {
          userId: targetUserId,
          organizationId,
        },
      },
    });
    if (!target) throw new Error("TEAM_MEMBER_NOT_FOUND");
    if (target.role === "owner") throw new Error("TEAM_TARGET_IS_OWNER");
    if (target.role === "reviewer") throw new Error("TEAM_ALREADY_REVIEWER");

    const updated = await tx.membership.update({
      where: { id: target.id },
      data: { role: "reviewer" },
    });
    await writeMemberEvent(tx, {
      organizationId,
      actorUserId: ownerUserId,
      targetUserId,
      action: MEMBER_EVENT.ASSIGN_REVIEWER,
      fromRole: target.role,
      toRole: "reviewer",
    });
    return updated;
  });
}

export async function revokeReviewerRole(
  ownerUserId: string,
  organizationId: string,
  targetUserId: string,
) {
  await requireOwner(ownerUserId, organizationId);
  if (ownerUserId === targetUserId) {
    throw new Error("TEAM_SELF_GRANT");
  }

  return prisma.$transaction(async (tx) => {
    const target = await tx.membership.findUnique({
      where: {
        userId_organizationId: {
          userId: targetUserId,
          organizationId,
        },
      },
    });
    if (!target) throw new Error("TEAM_MEMBER_NOT_FOUND");
    if (target.role === "owner") throw new Error("TEAM_CANNOT_DEMOTE_OWNER");
    if (target.role !== "reviewer") throw new Error("TEAM_NOT_REVIEWER");

    const updated = await tx.membership.update({
      where: { id: target.id },
      data: { role: "member" },
    });
    await writeMemberEvent(tx, {
      organizationId,
      actorUserId: ownerUserId,
      targetUserId,
      action: MEMBER_EVENT.REVOKE_REVIEWER,
      fromRole: "reviewer",
      toRole: "member",
    });
    return updated;
  });
}

export async function listTeam(userId: string, organizationId: string) {
  await requireMembership(userId, organizationId);
  const members = await prisma.membership.findMany({
    where: { organizationId },
    include: { user: { select: { id: true, email: true } } },
    orderBy: { createdAt: "asc" },
  });
  const invites = await prisma.organizationInvite.findMany({
    where: { organizationId, status: INVITE_STATUS.PENDING },
    orderBy: { createdAt: "desc" },
  });
  // reconcilia expirados na leitura (sem token)
  const now = new Date();
  for (const inv of invites) {
    if (isInviteExpired(inv, now)) {
      await prisma.$transaction(async (tx) => {
        await reconcileInviteExpiration(tx, inv, userId, now);
      });
    }
  }
  const pending = await prisma.organizationInvite.findMany({
    where: { organizationId, status: INVITE_STATUS.PENDING },
    orderBy: { createdAt: "desc" },
  });
  return { members, invites: pending };
}

export function teamErrorMessage(code: string): string {
  switch (code) {
    case "TEAM_NOT_OWNER":
      return MICROCOPY_TEAM.notOwner;
    case "TEAM_SELF_GRANT":
    case "TEAM_SELF_INVITE":
      return MICROCOPY_TEAM.selfGrantBlocked;
    case "TEAM_INVITE_EXPIRED":
      return MICROCOPY_TEAM.inviteExpired;
    case "TEAM_INVITE_INVALID":
    case "TEAM_INVITE_NOT_FOUND":
    case "TEAM_INVITE_NOT_PENDING":
      return MICROCOPY_TEAM.inviteInvalid;
    case "TEAM_EMAIL_MISMATCH":
      return MICROCOPY_TEAM.emailMismatch;
    case "TEAM_EMAIL_INVALID":
      return "Informe um e-mail válido.";
    case "TEAM_MEMBER_NOT_FOUND":
      return "Membro não encontrado nesta organização.";
    case "TEAM_ALREADY_REVIEWER":
      return "Esta pessoa já é revisor.";
    case "TEAM_TARGET_IS_OWNER":
    case "TEAM_CANNOT_DEMOTE_OWNER":
      return "A titularidade do owner é preservada.";
    case "TEAM_NOT_REVIEWER":
      return "Esta pessoa não é revisor.";
    default:
      return "";
  }
}
