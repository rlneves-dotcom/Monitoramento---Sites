import { prisma } from "@/lib/db";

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

export async function createOrganization(userId: string, name: string) {
  const trimmed = name.trim();
  if (trimmed.length < 2 || trimmed.length > 80) {
    throw new Error("ORG_NAME_INVALID");
  }

  const maxSites = Number(process.env.DEFAULT_MAX_SITES || 3);

  return prisma.$transaction(async (tx) => {
    const org = await tx.organization.create({
      data: {
        name: trimmed,
        maxSites,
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
