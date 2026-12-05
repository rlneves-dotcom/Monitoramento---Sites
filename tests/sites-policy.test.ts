import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { PrismaClient } from "@prisma/client";
import { hashPassword } from "../src/lib/password";
import { createOrganization } from "../src/lib/org";
import {
  createSite,
  deactivateSite,
  MICROCOPY,
  reactivateSite,
  siteErrorMessage,
} from "../src/lib/sites";

const prisma = new PrismaClient();
const suffix = Date.now().toString(36);

describe("política de sites e limite", () => {
  let userId: string;
  let orgId: string;

  beforeAll(async () => {
    const passwordHash = await hashPassword("senha-teste-123");
    const user = await prisma.user.create({
      data: { email: `policy-${suffix}@test.local`, passwordHash },
    });
    userId = user.id;
    const org = await createOrganization(userId, `Policy Org ${suffix}`);
    orgId = org.id;
    await prisma.organization.update({
      where: { id: orgId },
      data: { maxSites: 3 },
    });
  });

  afterAll(async () => {
    await prisma.site.deleteMany({ where: { organizationId: orgId } });
    await prisma.membership.deleteMany({ where: { organizationId: orgId } });
    await prisma.organization.deleteMany({ where: { id: orgId } });
    await prisma.user.deleteMany({ where: { id: userId } });
    await prisma.$disconnect();
  });

  it("bloqueia 4º site ativo com mensagem clara", async () => {
    for (let i = 1; i <= 3; i++) {
      await createSite(userId, orgId, {
        name: `Site ${i}`,
        address: `limit-${i}-${suffix}.example.com`,
        authorizationDeclared: true,
      });
    }
    await expect(
      createSite(userId, orgId, {
        name: "Site 4",
        address: `limit-4-${suffix}.example.com`,
        authorizationDeclared: true,
      }),
    ).rejects.toThrow("SITE_LIMIT");
    expect(siteErrorMessage("SITE_LIMIT")).toBe(MICROCOPY.limit);
  });

  it("duplicata na mesma org (inclui desativado)", async () => {
    const host = `dup-${suffix}.example.com`;
    const site = await createSite(userId, orgId, {
      name: "Dup",
      address: host,
      authorizationDeclared: true,
    }).catch(async () => {
      // org já no limite: libera uma vaga
      const active = await prisma.site.findFirst({
        where: { organizationId: orgId, active: true },
      });
      if (active) await deactivateSite(userId, orgId, active.id);
      return createSite(userId, orgId, {
        name: "Dup",
        address: host,
        authorizationDeclared: true,
      });
    });

    await deactivateSite(userId, orgId, site.id);
    await expect(
      createSite(userId, orgId, {
        name: "Dup 2",
        address: host,
        authorizationDeclared: true,
      }),
    ).rejects.toThrow("SITE_DUPLICATE_INACTIVE");
  });

  it("reativação respeita limite", async () => {
    // garantir 3 ativos e 1 desativado
    const all = await prisma.site.findMany({ where: { organizationId: orgId } });
    for (const s of all) {
      if (s.active) await deactivateSite(userId, orgId, s.id);
    }

    const created: string[] = [];
    for (let i = 1; i <= 3; i++) {
      const s = await createSite(userId, orgId, {
        name: `R${i}`,
        address: `react-${i}-${suffix}.example.com`,
        authorizationDeclared: true,
      });
      created.push(s.id);
    }
    await deactivateSite(userId, orgId, created[0]);
    const extra = await createSite(userId, orgId, {
      name: "R4",
      address: `react-4-${suffix}.example.com`,
      authorizationDeclared: true,
    });
    expect(extra.active).toBe(true);
    await expect(reactivateSite(userId, orgId, created[0])).rejects.toThrow(
      "SITE_LIMIT",
    );
  });

  it("persiste autodeclaração não verificada", async () => {
    const active = await prisma.site.findFirst({
      where: { organizationId: orgId, active: true },
    });
    if (active) await deactivateSite(userId, orgId, active.id);
    const site = await createSite(userId, orgId, {
      name: "Auth Decl",
      address: `authdecl-${suffix}.example.com`,
      authorizationDeclared: true,
      authorizationScope: "Dono do domínio de teste",
    });
    expect(site.authorizationDeclared).toBe(true);
    expect(site.authorizationVerified).toBe(false);
    expect(site.authorizationScope).toBe("Dono do domínio de teste");
  });
});
