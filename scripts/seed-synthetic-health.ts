/**
 * Seed local SPRINT-006: cria (se preciso) org/user/site APPROVED e grava cenários sintéticos.
 * Sem rede. Idempotente por e-mail fixo de seed.
 */
import { PrismaClient } from "@prisma/client";
import { hashPassword } from "../src/lib/password";
import { AUTH_STATUS } from "../src/lib/authorization";
import { seedSyntheticScenarios } from "../src/lib/health";

const prisma = new PrismaClient();
const SEED_EMAIL = "seed-health@local.test";

async function main() {
  const passwordHash = await hashPassword("seed-health-local-only");
  let user = await prisma.user.findUnique({ where: { email: SEED_EMAIL } });
  if (!user) {
    user = await prisma.user.create({
      data: { email: SEED_EMAIL, passwordHash },
    });
  }

  let membership = await prisma.membership.findFirst({
    where: { userId: user.id, role: "owner" },
    include: { organization: true },
  });

  let orgId: string;
  if (!membership) {
    const org = await prisma.organization.create({
      data: {
        name: "Org Seed Saúde",
        planCode: "DEVELOPER",
        maxSites: 3,
        maxInvestigationsPerMonth: 10,
        createdBy: user.id,
      },
    });
    membership = await prisma.membership.create({
      data: { userId: user.id, organizationId: org.id, role: "owner" },
      include: { organization: true },
    });
    orgId = org.id;
  } else {
    orgId = membership.organizationId;
  }

  let site = await prisma.site.findFirst({
    where: { organizationId: orgId, hostnameNormalized: "seed-saude.example.com" },
  });
  if (!site) {
    site = await prisma.site.create({
      data: {
        organizationId: orgId,
        name: "Site Seed Saúde",
        hostnameNormalized: "seed-saude.example.com",
        urlDisplay: "https://seed-saude.example.com",
        authorizationScope: "Seed local sintético",
        authorizationDeclared: true,
        authorizationVerified: true,
        authorizationStatus: AUTH_STATUS.APPROVED,
        declaredByUserId: user.id,
        decidedByUserId: user.id,
        decidedAt: new Date(),
        active: true,
      },
    });
  } else if (
    !site.active ||
    site.authorizationStatus !== AUTH_STATUS.APPROVED
  ) {
    site = await prisma.site.update({
      where: { id: site.id },
      data: {
        active: true,
        authorizationStatus: AUTH_STATUS.APPROVED,
        authorizationVerified: true,
      },
    });
  }

  await prisma.siteObservation.deleteMany({ where: { siteId: site.id } });
  await prisma.siteIncident.deleteMany({ where: { siteId: site.id } });

  const { count } = await seedSyntheticScenarios(user.id, orgId, site.id);
  console.log(
    JSON.stringify({
      ok: true,
      orgId,
      siteId: site.id,
      email: SEED_EMAIL,
      observations: count,
    }),
  );
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(() => prisma.$disconnect());
