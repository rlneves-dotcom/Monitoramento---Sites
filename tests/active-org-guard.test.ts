import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { PrismaClient } from "@prisma/client";
import { hashPassword } from "../src/lib/password";
import {
  createOrganization,
  requireActiveMembership,
  requireMembership,
} from "../src/lib/org";

const prisma = new PrismaClient();
const suffix = Date.now().toString(36);

describe("guard de org ativa (A1)", () => {
  let userId: string;
  let orgId: string;
  let otherOrg: string;

  beforeAll(async () => {
    const passwordHash = await hashPassword("senha-teste-123");
    const user = await prisma.user.create({
      data: { email: `guard-${suffix}@test.local`, passwordHash },
    });
    userId = user.id;
    orgId = (await createOrganization(userId, `Guard Org ${suffix}`)).id;
    const otherUser = await prisma.user.create({
      data: {
        email: `guard-other-${suffix}@test.local`,
        passwordHash,
      },
    });
    otherOrg = (await createOrganization(otherUser.id, `Other ${suffix}`)).id;
  });

  afterAll(async () => {
    await prisma.membership.deleteMany({
      where: { organizationId: { in: [orgId, otherOrg] } },
    });
    await prisma.organization.deleteMany({
      where: { id: { in: [orgId, otherOrg] } },
    });
    await prisma.user.deleteMany({
      where: { email: { contains: `guard-${suffix}` } },
    });
    await prisma.user.deleteMany({
      where: { email: { contains: `guard-other-${suffix}` } },
    });
    await prisma.$disconnect();
  });

  it("requireActiveMembership rejeita org nula", async () => {
    await expect(requireActiveMembership(userId, null)).rejects.toThrow(
      "FORBIDDEN_ORG",
    );
  });

  it("requireActiveMembership aceita membership válida", async () => {
    const m = await requireActiveMembership(userId, orgId);
    expect(m.organizationId).toBe(orgId);
  });

  it("requireMembership bloqueia org sem associação (selectOrganization)", async () => {
    await expect(requireMembership(userId, otherOrg)).rejects.toThrow(
      "FORBIDDEN_ORG",
    );
  });
});
