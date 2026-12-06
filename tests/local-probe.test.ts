import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { PrismaClient } from "@prisma/client";
import { AUTH_STATUS } from "../src/lib/authorization";
import {
  AVAILABILITY,
  CLASSIFICATION,
  OBS_SOURCE,
  ensureLocalProbeSite,
  isLocalProbeSite,
  recordLocalProbeObservation,
  recordSyntheticObservation,
} from "../src/lib/health";
import {
  LOCAL_HEALTH_PATH,
  parseAllowedProbeUrl,
  probeLocalHealth,
} from "../src/lib/local-probe";
import { hashPassword } from "../src/lib/password";

const prisma = new PrismaClient();
const suffix = Date.now().toString(36);

describe("SPRINT-009 allowlist de probe", () => {
  it("aceita loopback + path fixo", () => {
    const u = parseAllowedProbeUrl(`http://127.0.0.1:3000${LOCAL_HEALTH_PATH}`);
    expect(u.hostname).toBe("127.0.0.1");
    expect(u.pathname).toBe(LOCAL_HEALTH_PATH);
  });

  it("aceita localhost", () => {
    expect(
      parseAllowedProbeUrl(`http://localhost:3000${LOCAL_HEALTH_PATH}`).hostname,
    ).toBe("localhost");
  });

  it("bloqueia host externo", () => {
    expect(() =>
      parseAllowedProbeUrl(`http://example.com${LOCAL_HEALTH_PATH}`),
    ).toThrow("PROBE_URL_HOST");
  });

  it("bloqueia path diferente", () => {
    expect(() =>
      parseAllowedProbeUrl("http://127.0.0.1:3000/api/other"),
    ).toThrow("PROBE_URL_PATH");
  });

  it("bloqueia query/fragment", () => {
    expect(() =>
      parseAllowedProbeUrl(`http://127.0.0.1:3000${LOCAL_HEALTH_PATH}?x=1`),
    ).toThrow("PROBE_URL_EXTRA");
  });

  it("mapeia 2xx → UP", async () => {
    const out = await probeLocalHealth(async () =>
      new Response("{}", { status: 200 }),
    );
    expect(out.availabilityResult).toBe(AVAILABILITY.UP);
  });

  it("mapeia 5xx → DOWN", async () => {
    const out = await probeLocalHealth(async () =>
      new Response("err", { status: 503 }),
    );
    expect(out.availabilityResult).toBe(AVAILABILITY.DOWN);
  });

  it("mapeia timeout → TIMEOUT_AMBIGUOUS", async () => {
    const out = await probeLocalHealth(async (_url, init) => {
      return new Promise((_resolve, reject) => {
        init.signal?.addEventListener("abort", () => {
          const err = new Error("aborted");
          err.name = "AbortError";
          reject(err);
        });
      });
    }, undefined, 50);
    expect(out.availabilityResult).toBe(AVAILABILITY.TIMEOUT_AMBIGUOUS);
  });

  it("bloqueia redirect", async () => {
    const out = await probeLocalHealth(async () => {
      throw new Error("unexpected redirect");
    });
    expect(out.availabilityResult).toBe(AVAILABILITY.TIMEOUT_AMBIGUOUS);
    expect(out.detail).toBe("redirect_blocked");
  });

  it("conexão recusada → DOWN", async () => {
    const out = await probeLocalHealth(async () => {
      throw new TypeError("fetch failed");
    });
    expect(out.availabilityResult).toBe(AVAILABILITY.DOWN);
  });
});

describe("SPRINT-009 observação LOCAL", () => {
  let ownerId: string;
  let otherUserId: string;
  let orgId: string;
  let otherOrgId: string;
  let probeSiteId: string;
  let normalSiteId: string;

  beforeAll(async () => {
    const passwordHash = await hashPassword("senha-teste-123");
    const owner = await prisma.user.create({
      data: { email: `local-owner-${suffix}@test.local`, passwordHash },
    });
    const other = await prisma.user.create({
      data: { email: `local-other-${suffix}@test.local`, passwordHash },
    });
    ownerId = owner.id;
    otherUserId = other.id;

    const org = await prisma.organization.create({
      data: {
        name: `Local Org ${suffix}`,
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
        name: `Local Other ${suffix}`,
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

    const probe = await ensureLocalProbeSite(ownerId, orgId);
    probeSiteId = probe.id;
    expect(isLocalProbeSite(probe)).toBe(true);

    const normal = await prisma.site.create({
      data: {
        organizationId: orgId,
        name: "normal",
        hostnameNormalized: `n-${suffix}.example.com`,
        urlDisplay: `https://n-${suffix}.example.com`,
        authorizationScope: "teste",
        authorizationDeclared: true,
        authorizationVerified: true,
        authorizationStatus: AUTH_STATUS.APPROVED,
        declaredByUserId: ownerId,
        decidedByUserId: ownerId,
        decidedAt: new Date(),
        active: true,
      },
    });
    normalSiteId = normal.id;
  });

  afterAll(async () => {
    await prisma.internalAlert.deleteMany({
      where: { organizationId: { in: [orgId, otherOrgId] } },
    });
    await prisma.alertEmission.deleteMany({
      where: { organizationId: { in: [orgId, otherOrgId] } },
    });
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

  it("UP local com source=LOCAL e sem body", async () => {
    const obs = await recordLocalProbeObservation(ownerId, orgId, probeSiteId, {
      fetchImpl: async () => new Response(JSON.stringify({ ok: true }), { status: 200 }),
    });
    expect(obs.source).toBe(OBS_SOURCE.LOCAL);
    expect(obs.availabilityResult).toBe(AVAILABILITY.UP);
    expect(obs.classification).toBe(CLASSIFICATION.HEALTHY);
    expect(obs.note).toBeNull();
  });

  it("DOWN local persiste mesmo com alvo falhando", async () => {
    const obs = await recordLocalProbeObservation(ownerId, orgId, probeSiteId, {
      fetchImpl: async () => {
        throw new TypeError("fetch failed");
      },
    });
    expect(obs.source).toBe(OBS_SOURCE.LOCAL);
    expect(obs.availabilityResult).toBe(AVAILABILITY.DOWN);
    expect([
      CLASSIFICATION.SUSPECT_PENDING,
      CLASSIFICATION.CONFIRMED_FAILURE,
    ]).toContain(obs.classification);
  });

  it("timeout → INCONCLUSIVE (não confirma falha sozinho)", async () => {
    // limpa sequência anterior com UP sintético no mesmo site não — use LOCAL timeout
    const obs = await recordLocalProbeObservation(ownerId, orgId, probeSiteId, {
      fetchImpl: async (_url, init) =>
        new Promise((_resolve, reject) => {
          init.signal?.addEventListener("abort", () => {
            const err = new Error("aborted");
            err.name = "AbortError";
            reject(err);
          });
        }),
      timeoutMs: 40,
    });
    expect(obs.availabilityResult).toBe(AVAILABILITY.TIMEOUT_AMBIGUOUS);
    expect(obs.classification).toBe(CLASSIFICATION.INCONCLUSIVE);
  });

  it("bloqueia observação LOCAL em site não-probe", async () => {
    await expect(
      recordLocalProbeObservation(ownerId, orgId, normalSiteId, {
        fetchImpl: async () => new Response("{}", { status: 200 }),
      }),
    ).rejects.toThrow("NOT_LOCAL_PROBE_SITE");
  });

  it("isolamento entre organizações", async () => {
    await expect(
      recordLocalProbeObservation(otherUserId, otherOrgId, probeSiteId, {
        fetchImpl: async () => new Response("{}", { status: 200 }),
      }),
    ).rejects.toThrow();
  });

  it("fixtures sintéticas permanecem SYNTHETIC", async () => {
    const obs = await recordSyntheticObservation(ownerId, orgId, normalSiteId, {
      availabilityResult: AVAILABILITY.UP,
      observedAt: new Date(),
      durationMs: 10,
    });
    expect(obs.source).toBe(OBS_SOURCE.SYNTHETIC);
  });
});
