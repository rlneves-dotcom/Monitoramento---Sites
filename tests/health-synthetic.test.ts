import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { PrismaClient } from "@prisma/client";
import { AUTH_STATUS } from "../src/lib/authorization";
import {
  AVAILABILITY,
  CLASSIFICATION,
  INCIDENT_STATUS,
  OBSERVATION_RETENTION,
  classifyObservation,
  listObservationsForSite,
  recordSyntheticObservation,
  seedSyntheticScenarios,
} from "../src/lib/health";
import { hashPassword } from "../src/lib/password";

const prisma = new PrismaClient();
const suffix = Date.now().toString(36);

describe("SPRINT-006 saúde sintética", () => {
  let ownerId: string;
  let otherUserId: string;
  let orgId: string;
  let otherOrgId: string;
  let siteId: string;
  let otherSiteId: string;
  let ineligibleSiteId: string;

  async function makeApprovedSite(
    org: string,
    host: string,
    declaredBy: string,
  ) {
    return prisma.site.create({
      data: {
        organizationId: org,
        name: host,
        hostnameNormalized: host,
        urlDisplay: `https://${host}`,
        authorizationScope: "teste",
        authorizationDeclared: true,
        authorizationVerified: true,
        authorizationStatus: AUTH_STATUS.APPROVED,
        declaredByUserId: declaredBy,
        decidedByUserId: declaredBy,
        decidedAt: new Date(),
        active: true,
      },
    });
  }

  beforeAll(async () => {
    const passwordHash = await hashPassword("senha-teste-123");
    const owner = await prisma.user.create({
      data: { email: `health-owner-${suffix}@test.local`, passwordHash },
    });
    const other = await prisma.user.create({
      data: { email: `health-other-${suffix}@test.local`, passwordHash },
    });
    ownerId = owner.id;
    otherUserId = other.id;

    const org = await prisma.organization.create({
      data: {
        name: `Health Org ${suffix}`,
        planCode: "DEVELOPER",
        maxSites: 3,
        maxInvestigationsPerMonth: 10,
        createdBy: ownerId,
      },
    });
    orgId = org.id;
    await prisma.membership.create({
      data: { userId: ownerId, organizationId: orgId, role: "owner" },
    });

    const otherOrg = await prisma.organization.create({
      data: {
        name: `Health Other ${suffix}`,
        planCode: "DEVELOPER",
        maxSites: 3,
        maxInvestigationsPerMonth: 10,
        createdBy: otherUserId,
      },
    });
    otherOrgId = otherOrg.id;
    await prisma.membership.create({
      data: {
        userId: otherUserId,
        organizationId: otherOrgId,
        role: "owner",
      },
    });

    siteId = (await makeApprovedSite(orgId, `h1-${suffix}.example.com`, ownerId))
      .id;
    otherSiteId = (
      await makeApprovedSite(otherOrgId, `h2-${suffix}.example.com`, otherUserId)
    ).id;
    const ineligible = await prisma.site.create({
      data: {
        organizationId: orgId,
        name: "Declared only",
        hostnameNormalized: `decl-${suffix}.example.com`,
        urlDisplay: `https://decl-${suffix}.example.com`,
        authorizationScope: "teste",
        authorizationDeclared: true,
        authorizationVerified: false,
        authorizationStatus: AUTH_STATUS.DECLARED,
        declaredByUserId: ownerId,
        active: true,
      },
    });
    ineligibleSiteId = ineligible.id;
  });

  afterAll(async () => {
    await prisma.siteObservation.deleteMany({
      where: { organizationId: { in: [orgId, otherOrgId] } },
    });
    await prisma.siteIncident.deleteMany({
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
      where: { id: { in: [ownerId, otherUserId] } },
    });
    await prisma.$disconnect();
  });

  it("A2: classificação — 2 DOWN confirma; restrito inconclusivo; UP recupera", () => {
    expect(classifyObservation(AVAILABILITY.DOWN, null)).toBe(
      CLASSIFICATION.SUSPECT_PENDING,
    );
    expect(
      classifyObservation(AVAILABILITY.DOWN, {
        availabilityResult: AVAILABILITY.DOWN,
        classification: CLASSIFICATION.SUSPECT_PENDING,
      }),
    ).toBe(CLASSIFICATION.CONFIRMED_FAILURE);
    expect(classifyObservation(AVAILABILITY.RESTRICTED, null)).toBe(
      CLASSIFICATION.INCONCLUSIVE,
    );
    expect(
      classifyObservation(AVAILABILITY.UP, {
        availabilityResult: AVAILABILITY.DOWN,
        classification: CLASSIFICATION.CONFIRMED_FAILURE,
      }),
    ).toBe(CLASSIFICATION.RECOVERED);
  });

  it("A1/A3: sequência sintética cria um incidente e confirma", async () => {
    const t0 = new Date("2026-12-05T12:00:00.000Z");
    const first = await recordSyntheticObservation(ownerId, orgId, siteId, {
      availabilityResult: AVAILABILITY.DOWN,
      observedAt: t0,
      note: "1",
    });
    expect(first.classification).toBe(CLASSIFICATION.SUSPECT_PENDING);
    expect(first.source).toBe("SYNTHETIC");

    const second = await recordSyntheticObservation(ownerId, orgId, siteId, {
      availabilityResult: AVAILABILITY.DOWN,
      observedAt: new Date(t0.getTime() + 60_000),
      note: "2",
    });
    expect(second.classification).toBe(CLASSIFICATION.CONFIRMED_FAILURE);

    const incidents = await prisma.siteIncident.findMany({
      where: { siteId },
    });
    expect(incidents).toHaveLength(1);
    expect(incidents[0].status).toBe(INCIDENT_STATUS.CONFIRMED);

    const recovered = await recordSyntheticObservation(ownerId, orgId, siteId, {
      availabilityResult: AVAILABILITY.UP,
      observedAt: new Date(t0.getTime() + 120_000),
    });
    expect(recovered.classification).toBe(CLASSIFICATION.RECOVERED);
    const after = await prisma.siteIncident.findUniqueOrThrow({
      where: { id: incidents[0].id },
    });
    expect(after.status).toBe(INCIDENT_STATUS.RECOVERED);
  });

  it("A5: site não elegível e isolamento cross-org", async () => {
    await expect(
      recordSyntheticObservation(ownerId, orgId, ineligibleSiteId, {
        availabilityResult: AVAILABILITY.UP,
        observedAt: new Date(),
      }),
    ).rejects.toThrow("SITE_NOT_ELIGIBLE");

    await expect(
      listObservationsForSite(ownerId, orgId, otherSiteId),
    ).rejects.toThrow("SITE_NOT_FOUND");

    await expect(
      recordSyntheticObservation(ownerId, otherOrgId, otherSiteId, {
        availabilityResult: AVAILABILITY.UP,
        observedAt: new Date(),
      }),
    ).rejects.toThrow("FORBIDDEN_ORG");
  });

  it("A3/A4: retenção 100 e seed de cenários", { timeout: 20_000 }, async () => {
    const clean = await makeApprovedSite(
      orgId,
      `ret-${suffix}.example.com`,
      ownerId,
    );
    const base = new Date("2026-12-05T10:00:00.000Z");
    for (let i = 0; i < OBSERVATION_RETENTION + 5; i++) {
      await recordSyntheticObservation(ownerId, orgId, clean.id, {
        availabilityResult: AVAILABILITY.UP,
        observedAt: new Date(base.getTime() + i * 1000),
      });
    }
    const kept = await prisma.siteObservation.count({
      where: { siteId: clean.id },
    });
    expect(kept).toBe(OBSERVATION_RETENTION);

    await prisma.siteObservation.deleteMany({ where: { siteId: clean.id } });
    await prisma.siteIncident.deleteMany({ where: { siteId: clean.id } });
    const seeded = await seedSyntheticScenarios(
      ownerId,
      orgId,
      clean.id,
      new Date("2026-12-05T15:00:00.000Z"),
    );
    expect(seeded.count).toBe(7);
    const list = await listObservationsForSite(ownerId, orgId, clean.id);
    expect(list.some((o) => o.classification === CLASSIFICATION.INCONCLUSIVE)).toBe(
      true,
    );
    expect(
      list.some((o) => o.classification === CLASSIFICATION.CONFIRMED_FAILURE),
    ).toBe(true);
  });
});
