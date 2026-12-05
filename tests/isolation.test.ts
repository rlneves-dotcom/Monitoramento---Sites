import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { PrismaClient } from "@prisma/client";
import { hashPassword } from "../src/lib/password";
import { createOrganization, requireMembership } from "../src/lib/org";
import { createSite, listSitesForOrg } from "../src/lib/sites";

const prisma = new PrismaClient();
const suffix = Date.now().toString(36);

describe("isolamento entre organizações", () => {
  let userA: string;
  let userB: string;
  let orgA: string;
  let orgB: string;

  beforeAll(async () => {
    const passwordHash = await hashPassword("senha-teste-123");
    const a = await prisma.user.create({
      data: { email: `a-${suffix}@test.local`, passwordHash },
    });
    const b = await prisma.user.create({
      data: { email: `b-${suffix}@test.local`, passwordHash },
    });
    userA = a.id;
    userB = b.id;
    orgA = (await createOrganization(userA, `Org A ${suffix}`)).id;
    orgB = (await createOrganization(userB, `Org B ${suffix}`)).id;
    await createSite(userA, orgA, {
      name: "Site A",
      address: `a-${suffix}.example.com`,
      authorizationDeclared: true,
      authorizationScope: "Responsável pelo site A",
    });
  });

  afterAll(async () => {
    await prisma.site.deleteMany({
      where: { organizationId: { in: [orgA, orgB] } },
    });
    await prisma.membership.deleteMany({
      where: { organizationId: { in: [orgA, orgB] } },
    });
    await prisma.organization.deleteMany({
      where: { id: { in: [orgA, orgB] } },
    });
    await prisma.user.deleteMany({ where: { id: { in: [userA, userB] } } });
    await prisma.$disconnect();
  });

  it("usuário B não acessa org A", async () => {
    await expect(requireMembership(userB, orgA)).rejects.toThrow("FORBIDDEN_ORG");
  });

  it("usuário B não lista sites da org A", async () => {
    await expect(listSitesForOrg(userB, orgA)).rejects.toThrow("FORBIDDEN_ORG");
  });

  it("usuário B não cria site na org A", async () => {
    await expect(
      createSite(userB, orgA, {
        name: "Invasão",
        address: `hack-${suffix}.example.com`,
        authorizationDeclared: true,
      }),
    ).rejects.toThrow("FORBIDDEN_ORG");
  });

  it("mesma hostname pode existir em orgs distintas", async () => {
    const host = `shared-${suffix}.example.com`;
    await createSite(userA, orgA, {
      name: "Shared A",
      address: host,
      authorizationDeclared: true,
    });
    const siteB = await createSite(userB, orgB, {
      name: "Shared B",
      address: host,
      authorizationDeclared: true,
    });
    expect(siteB.hostnameNormalized).toBe(host);
  });
});
