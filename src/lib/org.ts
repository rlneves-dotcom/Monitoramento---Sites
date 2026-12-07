import { prisma } from "@/lib/db";
import {
  DEFAULT_PLAN_CODE,
  getPlanDefinition,
} from "@/lib/plans/catalog";

export async function listOrganizationsForUser(userId: string) {
  return prisma.membership.findMany({
    where: { userId },
    include: { organization: true },
    orderBy: { createdAt: "asc" },
  });
}

export async function getMembership(userId: string, organizationId: string) {
  return prisma.membership.findUnique({
    where: {
      userId_organizationId: { userId, organizationId },
    },
    include: { organization: true },
  });
}

export async function requireMembership(userId: string, organizationId: string) {
  const membership = await getMembership(userId, organizationId);
  if (!membership) {
    throw new Error("FORBIDDEN_ORG");
  }
  return membership;
}

/** Validação central: org ativa só é aceita com membership no servidor. */
export async function requireActiveMembership(
  userId: string,
  organizationId: string | null | undefined,
) {
  if (!organizationId) {
    throw new Error("FORBIDDEN_ORG");
  }
  return requireMembership(userId, organizationId);
}

export async function createOrganization(userId: string, name: string) {
  const trimmed = name.trim();
  if (trimmed.length < 2 || trimmed.length > 80) {
    throw new Error("ORG_NAME_INVALID");
  }

  const plan = getPlanDefinition(DEFAULT_PLAN_CODE)!;
  const maxSites =
    Number(process.env.DEFAULT_MAX_SITES || plan.maxSites || 3) ||
    plan.maxSites ||
    3;
  // Novas orgs: plano Developer (GO SPRINT-005), salvo override env só de maxSites legado
  const useCatalogDefault =
    !process.env.DEFAULT_MAX_SITES ||
    Number(process.env.DEFAULT_MAX_SITES) === plan.maxSites;

  return prisma.$transaction(async (tx) => {
    const org = await tx.organization.create({
      data: {
        name: trimmed,
        planCode: useCatalogDefault ? DEFAULT_PLAN_CODE : "CUSTOM_LEGACY",
        maxSites,
        maxInvestigationsPerMonth: useCatalogDefault
          ? (plan.maxInvestigationsPerMonth ?? 10)
          : 0,
        planLegacyCustom: !useCatalogDefault,
        createdBy: userId,
      },
    });

    await tx.membership.create({
      data: {
        userId,
        organizationId: org.id,
        role: "owner",
      },
    });

    return org;
  });
}
