import { prisma } from "@/lib/db";
import {
  AUTH_ACTION,
  AUTH_STATUS,
  MICROCOPY_AUTH,
  authErrorMessage,
  reconcileExpiration,
} from "@/lib/authorization";
import {
  displayUrlFromHostname,
  hostnameErrorMessage,
  normalizeHostname,
} from "@/lib/hostname";
import { requireMembership } from "@/lib/org";

export const MICROCOPY = {
  empty:
    "Você ainda não tem sites cadastrados. Adicione um site que você tem autorização para gerenciar.",
  declaration:
    "Declaro que sou responsável por este site ou tenho autorização para cadastrá-lo.",
  status: MICROCOPY_AUTH.statusDeclared,
  statusComplement: MICROCOPY_AUTH.monitoringNotStarted,
  validationNeeded: MICROCOPY_AUTH.validationNeeded,
  duplicate: "Este endereço já está cadastrado nesta organização.",
  limit: "Você atingiu o limite de sites ativos desta organização.",
  successCreate: "Site cadastrado.",
  successUpdate: "Alterações salvas.",
  successDeactivate: "Site desativado.",
  successAuthRequest: "Solicitação de validação registrada.",
  successAuthApprove: "Autorização validada.",
  successAuthReject: "Validação recusada.",
  successAuthRevoke: "Autorização revogada.",
  authError: "Não foi possível entrar. Confira os dados e tente novamente.",
  unexpected: "Não foi possível concluir a ação. Tente novamente.",
  deactivateConfirm:
    "Desativar este site? Ele deixará de contar como ativo. Você poderá reativá-lo se houver espaço no limite.",
  revokeConfirm: MICROCOPY_AUTH.revokeConfirm,
} as const;

export type SiteInput = {
  name: string;
  address: string;
  authorizationDeclared: boolean;
  authorizationScope?: string;
};

function validateSiteInput(input: SiteInput) {
  const name = input.name.trim();
  if (name.length < 2 || name.length > 80) {
    throw new Error("SITE_NAME_INVALID");
  }
  if (!input.authorizationDeclared) {
    throw new Error("AUTH_DECLARATION_REQUIRED");
  }
  const scope =
    (input.authorizationScope?.trim() ||
      "Responsável ou autorizado a cadastrar o site") ??
    "";
  if (scope.length < 3 || scope.length > 200) {
    throw new Error("AUTH_SCOPE_INVALID");
  }

  let hostname: string;
  try {
    hostname = normalizeHostname(input.address);
  } catch (e) {
    const code = e instanceof Error ? e.message : "HOSTNAME_INVALID";
    throw new Error(code);
  }

  return {
    name,
    hostname,
    urlDisplay: displayUrlFromHostname(hostname),
    scope,
  };
}

export async function getOrgSiteStats(organizationId: string) {
  const org = await prisma.organization.findUniqueOrThrow({
    where: { id: organizationId },
  });
  // Probe local 127.0.0.1 não consome limite comercial (SPRINT-009).
  const activeCount = await prisma.site.count({
    where: {
      organizationId,
      active: true,
      hostnameNormalized: { not: "127.0.0.1" },
    },
  });
  return {
    activeCount,
    maxSites: org.maxSites,
    atLimit: activeCount >= org.maxSites,
    overLimit: activeCount > org.maxSites,
    planCode: org.planCode,
  };
}

export async function listSitesForOrg(userId: string, organizationId: string) {
  await requireMembership(userId, organizationId);
  return prisma.site.findMany({
    where: { organizationId },
    orderBy: [{ active: "desc" }, { name: "asc" }],
  });
}

export async function createSite(
  userId: string,
  organizationId: string,
  input: SiteInput,
) {
  await requireMembership(userId, organizationId);
  const data = validateSiteInput(input);

  const existing = await prisma.site.findUnique({
    where: {
      organizationId_hostnameNormalized: {
        organizationId,
        hostnameNormalized: data.hostname,
      },
    },
  });

  if (existing) {
    if (!existing.active) {
      const err = new Error("SITE_DUPLICATE_INACTIVE");
      (err as Error & { siteId?: string }).siteId = existing.id;
      throw err;
    }
    throw new Error("SITE_DUPLICATE");
  }

  return prisma.$transaction(async (tx) => {
    // Bloqueia a organização para enforcement de limite sob concorrência
    await tx.$queryRaw`SELECT id FROM "Organization" WHERE id = ${organizationId} FOR UPDATE`;
    const org = await tx.organization.findUniqueOrThrow({
      where: { id: organizationId },
    });
    const activeCount = await tx.site.count({
      where: {
        organizationId,
        active: true,
        hostnameNormalized: { not: "127.0.0.1" },
      },
    });
    if (activeCount >= org.maxSites) {
      throw new Error("SITE_LIMIT");
    }

    return tx.site.create({
      data: {
        organizationId,
        name: data.name,
        hostnameNormalized: data.hostname,
        urlDisplay: data.urlDisplay,
        authorizationScope: data.scope,
        authorizationDeclared: true,
        authorizationVerified: false,
        authorizationStatus: AUTH_STATUS.DECLARED,
        declaredByUserId: userId,
        declaredAt: new Date(),
        active: true,
      },
    });
  });
}

export async function updateSite(
  userId: string,
  organizationId: string,
  siteId: string,
  input: SiteInput,
) {
  await requireMembership(userId, organizationId);
  const data = validateSiteInput(input);

  const site = await prisma.site.findFirst({
    where: { id: siteId, organizationId },
  });
  if (!site) {
    throw new Error("SITE_NOT_FOUND");
  }

  if (data.hostname !== site.hostnameNormalized) {
    const conflict = await prisma.site.findUnique({
      where: {
        organizationId_hostnameNormalized: {
          organizationId,
          hostnameNormalized: data.hostname,
        },
      },
    });
    if (conflict && conflict.id !== site.id) {
      throw new Error(conflict.active ? "SITE_DUPLICATE" : "SITE_DUPLICATE_INACTIVE");
    }
  }

  const hostnameOrScopeChanged =
    data.hostname !== site.hostnameNormalized ||
    data.scope !== site.authorizationScope;

  return prisma.$transaction(async (tx) => {
    let current = site;
    current = await reconcileExpiration(tx, current, userId);

    if (!hostnameOrScopeChanged) {
      return tx.site.update({
        where: { id: current.id },
        data: {
          name: data.name,
        },
      });
    }

    const from = current.authorizationStatus;
    const updated = await tx.site.update({
      where: { id: current.id },
      data: {
        name: data.name,
        hostnameNormalized: data.hostname,
        urlDisplay: data.urlDisplay,
        authorizationScope: data.scope,
        authorizationDeclared: true,
        authorizationVerified: false,
        authorizationStatus: AUTH_STATUS.DECLARED,
        declaredByUserId: userId,
        declaredAt: new Date(),
        requestedByUserId: null,
        requestedAt: null,
        decidedByUserId: null,
        decidedAt: null,
        decisionNote: null,
        evidenceRef: null,
        revokedAt: null,
        expiredReconciledAt: null,
      },
    });
    await tx.authorizationEvent.create({
      data: {
        siteId: current.id,
        organizationId,
        actorUserId: userId,
        action: AUTH_ACTION.DOMAIN_CHANGE_RESET,
        fromStatus: from,
        toStatus: AUTH_STATUS.DECLARED,
        note: "Hostname ou escopo alterado; elegibilidade anterior invalidada.",
      },
    });
    return updated;
  });
}

export async function deactivateSite(
  userId: string,
  organizationId: string,
  siteId: string,
) {
  await requireMembership(userId, organizationId);
  const site = await prisma.site.findFirst({
    where: { id: siteId, organizationId },
  });
  if (!site) {
    throw new Error("SITE_NOT_FOUND");
  }
  if (!site.active) {
    return site;
  }
  return prisma.site.update({
    where: { id: site.id },
    data: { active: false, deactivatedAt: new Date() },
  });
}

export async function reactivateSite(
  userId: string,
  organizationId: string,
  siteId: string,
) {
  await requireMembership(userId, organizationId);

  return prisma.$transaction(async (tx) => {
    await tx.$queryRaw`SELECT id FROM "Organization" WHERE id = ${organizationId} FOR UPDATE`;
    const site = await tx.site.findFirst({
      where: { id: siteId, organizationId },
    });
    if (!site) {
      throw new Error("SITE_NOT_FOUND");
    }
    if (site.active) {
      return site;
    }

    const org = await tx.organization.findUniqueOrThrow({
      where: { id: organizationId },
    });
    const activeCount = await tx.site.count({
      where: {
        organizationId,
        active: true,
        hostnameNormalized: { not: "127.0.0.1" },
      },
    });
    if (
      site.hostnameNormalized !== "127.0.0.1" &&
      activeCount >= org.maxSites
    ) {
      throw new Error("SITE_LIMIT");
    }

    return tx.site.update({
      where: { id: site.id },
      data: { active: true, deactivatedAt: null },
    });
  });
}

export function siteErrorMessage(code: string): string {
  const authMsg = authErrorMessage(code);
  if (authMsg) return authMsg;
  switch (code) {
    case "SITE_NAME_INVALID":
      return "Informe um nome entre 2 e 80 caracteres.";
    case "AUTH_DECLARATION_REQUIRED":
      return MICROCOPY.declaration;
    case "AUTH_SCOPE_INVALID":
      return "Informe o escopo da autorização.";
    case "SITE_DUPLICATE":
    case "SITE_DUPLICATE_INACTIVE":
      return MICROCOPY.duplicate;
    case "SITE_LIMIT":
      return MICROCOPY.limit;
    case "SITE_NOT_FOUND":
      return "Site não encontrado.";
    case "FORBIDDEN_ORG":
      return "Você não tem acesso a esta organização.";
    case "UNAUTHENTICATED":
      return MICROCOPY.authError;
    default:
      if (code.startsWith("HOSTNAME_")) {
        return hostnameErrorMessage(code);
      }
      return MICROCOPY.unexpected;
  }
}
