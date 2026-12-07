/**
 * Garante 2 orgs de teste + 1 site cada no DATABASE_URL atual (idempotente).
 */
import { PrismaClient } from "@prisma/client";
import { hashPassword } from "../../src/lib/password";
import {
  BACKUP_SEED_EMAIL_A,
  BACKUP_SEED_EMAIL_B,
  BACKUP_SEED_ORG_A,
  BACKUP_SEED_ORG_B,
} from "../../src/lib/local-backup-restore";
import { AUTH_STATUS } from "../../src/lib/authorization";

const prisma = new PrismaClient();

async function ensureUser(email: string) {
  const existing = await prisma.user.findUnique({ where: { email } });
  if (existing) return existing;
  const passwordHash = await hashPassword("backup-restore-local-only");
  return prisma.user.create({ data: { email, passwordHash } });
}

async function ensureOrg(userId: string, name: string) {
  const membership = await prisma.membership.findFirst({
    where: { userId, role: "owner", organization: { name } },
    include: { organization: true },
  });
  if (membership) return membership.organization;
  const org = await prisma.organization.create({
    data: {
      name,
      planCode: "DEVELOPER",
      maxSites: 3,
      maxInvestigationsPerMonth: 10,
      createdBy: userId,
    },
  });
  await prisma.membership.create({
    data: { userId, organizationId: org.id, role: "owner" },
  });
  return org;
}

async function ensureSite(
  orgId: string,
  userId: string,
  name: string,
  hostname: string,
) {
  const existing = await prisma.site.findUnique({
    where: {
      organizationId_hostnameNormalized: {
        organizationId: orgId,
        hostnameNormalized: hostname,
      },
    },
  });
  if (existing) return existing;
  return prisma.site.create({
    data: {
      organizationId: orgId,
      name,
      hostnameNormalized: hostname,
      urlDisplay: `https://${hostname}`,
      authorizationScope: "Seed local SPRINT-085",
      authorizationDeclared: true,
      authorizationVerified: true,
      authorizationStatus: AUTH_STATUS.APPROVED,
      declaredByUserId: userId,
      decidedByUserId: userId,
      decidedAt: new Date(),
      active: true,
    },
  });
}

async function main() {
  const userA = await ensureUser(BACKUP_SEED_EMAIL_A);
  const userB = await ensureUser(BACKUP_SEED_EMAIL_B);
  const orgA = await ensureOrg(userA.id, BACKUP_SEED_ORG_A);
  const orgB = await ensureOrg(userB.id, BACKUP_SEED_ORG_B);
  await ensureSite(orgA.id, userA.id, "Site A backup", "backup-a.local.test");
  await ensureSite(orgB.id, userB.id, "Site B backup", "backup-b.local.test");
  console.log(
    JSON.stringify({
      ok: true,
      orgA: orgA.id,
      orgB: orgB.id,
      userA: userA.id,
      userB: userB.id,
    }),
  );
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
