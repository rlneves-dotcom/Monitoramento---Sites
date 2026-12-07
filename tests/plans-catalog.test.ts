import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { PrismaClient } from "@prisma/client";
import { hashPassword } from "../src/lib/password";
import { createOrganization } from "../src/lib/org";
import {
  PLAN_CATALOG,
  assignPlan,
  getOrgPlanView,
  migrateOrganizationsToPlans,
  planErrorMessage,
} from "../src/lib/plans";
import {
  createSite,
  deactivateSite,
  reactivateSite,
} from "../src/lib/sites";

const prisma = new PrismaClient();
const suffix = Date.now().toString(36);

describe("SPRINT-005 catálogo e limites", () => {
  let ownerId: string;
  let memberId: string;
  let orgId: string;
  let otherOrgId: string;

  beforeAll(async () => {
    const passwordHash = await hashPassword("senha-teste-123");
    const owner = await prisma.user.create({
      data: { email: `plan-owner-${suffix}@test.local`, passwordHash },
    });
    const member = await prisma.user.create({
      data: { email: `plan-member-${suffix}@test.local`, passwordHash },
    });
    ownerId = owner.id;
    memberId = member.id;
    const org = await createOrganization(ownerId, `Plan Org ${suffix}`);
    orgId = org.id;
    await prisma.membership.create({
      data: { userId: memberId, organizationId: orgId, role: "member" },
    });
    const other = await createOrganization(ownerId, `Plan Other ${suffix}`);
    otherOrgId = other.id;
  });

  afterAll(async () => {
    await prisma.planChangeEvent.deleteMany({
      where: { organizationId: { in: [orgId, otherOrgId] } },
    });
    await prisma.site.deleteMany({
      where: { organizationId: { in: [orgId, otherOrgId] } },
    });
    await prisma.membership.deleteMany({
      where: { organizationId: { in: [orgId, otherOrgId] } },
    });
    await prisma.organization.deleteMany({
      where: { id: { in: [orgId, otherOrgId] } },
    });
    await prisma.user.deleteMany({
      where: { id: { in: [ownerId, memberId] } },
    });
    await prisma.$disconnect();
  });

  it("A1: catálogo tem 9 planos com preços de 02", () => {
    expect(PLAN_CATALOG).toHaveLength(9);
    const byCode = Object.fromEntries(PLAN_CATALOG.map((p) => [p.code, p]));
    expect(byCode.FREE.priceMonthlyBrl).toBe(0);
    expect(byCode.ESSENTIAL.priceMonthlyBrl).toBe(9.9);
    expect(byCode.DEVELOPER.maxSites).toBe(3);
    expect(byCode.DEVELOPER.maxInvestigationsPerMonth).toBe(10);
    expect(byCode.ENTERPRISE.priceMonthlyBrl).toBeNull();
    expect(byCode.ENTERPRISE.maxSites).toBeNull();
  });

  it("A2: nova org recebe Developer; member não altera plano", async () => {
    const org = await prisma.organization.findUniqueOrThrow({
      where: { id: orgId },
    });
    expect(org.planCode).toBe("DEVELOPER");
    expect(org.maxSites).toBe(3);
    await expect(
      assignPlan(memberId, orgId, "ESSENTIAL"),
    ).rejects.toThrow("PLAN_NOT_OWNER");
    expect(planErrorMessage("PLAN_NOT_OWNER")).toMatch(/owner/i);
  });

  it("A2/A5: owner altera plano; isolamento cross-org", async () => {
    await assignPlan(ownerId, orgId, "ESSENTIAL");
    const view = await getOrgPlanView(ownerId, orgId);
    expect(view.planCode).toBe("ESSENTIAL");
    expect(view.maxSites).toBe(1);
    expect(view.priceLabel).toMatch(/R\$/);

    await expect(
      assignPlan(ownerId, otherOrgId, "FREE"), // owner of both — ok
    ).resolves.toBeTruthy();

    // member não vê/altera outra org
    await expect(getOrgPlanView(memberId, otherOrgId)).rejects.toThrow(
      "FORBIDDEN_ORG",
    );
  });

  it("A3: downgrade com excedente bloqueia create/reativar; desativar libera", async () => {
    await assignPlan(ownerId, orgId, "INTEGRITY"); // 5 sites
    const hosts: string[] = [];
    for (let i = 1; i <= 3; i++) {
      const h = `plan-a3-${i}-${suffix}.example.com`;
      hosts.push(h);
      await createSite(ownerId, orgId, {
        name: `A3 ${i}`,
        address: h,
        authorizationDeclared: true,
      });
    }
    await assignPlan(ownerId, orgId, "ESSENTIAL"); // 1 site
    const view = await getOrgPlanView(ownerId, orgId);
    expect(view.overLimit).toBe(true);
    expect(view.activeCount).toBe(3);
    expect(view.maxSites).toBe(1);

    await expect(
      createSite(ownerId, orgId, {
        name: "Extra",
        address: `plan-a3-x-${suffix}.example.com`,
        authorizationDeclared: true,
      }),
    ).rejects.toThrow("SITE_LIMIT");

    const sites = await prisma.site.findMany({
      where: { organizationId: orgId, active: true },
    });
    await deactivateSite(ownerId, orgId, sites[0].id);
    await deactivateSite(ownerId, orgId, sites[1].id);
    // ainda 1 ativo = no limite
    await expect(
      reactivateSite(ownerId, orgId, sites[0].id),
    ).rejects.toThrow("SITE_LIMIT");

    await deactivateSite(ownerId, orgId, sites[2].id);
    await reactivateSite(ownerId, orgId, sites[0].id);
    const after = await getOrgPlanView(ownerId, orgId);
    expect(after.activeCount).toBe(1);
    expect(after.overLimit).toBe(false);
  });

  it("A1/A4: Enterprise exige maxSites; preço Sob consulta", async () => {
    await expect(
      assignPlan(ownerId, orgId, "ENTERPRISE"),
    ).rejects.toThrow("PLAN_ENTERPRISE_SITES_REQUIRED");
    await assignPlan(ownerId, orgId, "ENTERPRISE", {
      maxSites: 7,
      maxInvestigationsPerMonth: 100,
    });
    const view = await getOrgPlanView(ownerId, orgId);
    expect(view.planCode).toBe("ENTERPRISE");
    expect(view.maxSites).toBe(7);
    expect(view.maxInvestigationsPerMonth).toBe(100);
    expect(view.priceLabel).toBe("Sob consulta");
  });

  it("A2: migração idempotente maxSites=3→DEVELOPER e legado", async () => {
    const passwordHash = await hashPassword("senha-teste-123");
    const u = await prisma.user.create({
      data: { email: `mig-${suffix}@test.local`, passwordHash },
    });
    const a = await prisma.organization.create({
      data: {
        name: `Mig3 ${suffix}`,
        maxSites: 3,
        planCode: "DEVELOPER",
        maxInvestigationsPerMonth: 0,
        planLegacyCustom: false,
        createdBy: u.id,
      },
    });
    await prisma.membership.create({
      data: { userId: u.id, organizationId: a.id, role: "owner" },
    });
    const b = await prisma.organization.create({
      data: {
        name: `MigLeg ${suffix}`,
        maxSites: 9,
        planCode: "DEVELOPER",
        maxInvestigationsPerMonth: 0,
        planLegacyCustom: false,
        createdBy: u.id,
      },
    });
    await prisma.membership.create({
      data: { userId: u.id, organizationId: b.id, role: "owner" },
    });

    const first = await migrateOrganizationsToPlans(u.id);
    expect(first.migrated + first.legacy).toBeGreaterThanOrEqual(2);
    const aAfter = await prisma.organization.findUniqueOrThrow({
      where: { id: a.id },
    });
    expect(aAfter.planCode).toBe("DEVELOPER");
    expect(aAfter.maxInvestigationsPerMonth).toBe(10);
    const bAfter = await prisma.organization.findUniqueOrThrow({
      where: { id: b.id },
    });
    expect(bAfter.planCode).toBe("CUSTOM_LEGACY");
    expect(bAfter.maxSites).toBe(9);
    expect(bAfter.planLegacyCustom).toBe(true);

    const second = await migrateOrganizationsToPlans(u.id);
    expect(second.migrated + second.legacy).toBe(0);

    await prisma.planChangeEvent.deleteMany({
      where: { organizationId: { in: [a.id, b.id] } },
    });
    await prisma.membership.deleteMany({
      where: { organizationId: { in: [a.id, b.id] } },
    });
    await prisma.organization.deleteMany({
      where: { id: { in: [a.id, b.id] } },
    });
    await prisma.user.deleteMany({ where: { id: u.id } });
  });
});
