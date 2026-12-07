import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { PrismaClient } from "@prisma/client";
import {
  ALERT_KIND,
  ALERT_PREF_KEY,
  MICROCOPY_ALERTS,
  alertPrefKeyLabel,
  collectMutedSiteIds,
  emitInternalAlertsForIncident,
  getSiteAlertMute,
  setSiteAlertMuted,
  siteAlertMuteFlash,
} from "@/lib/alerts";
import { hashPassword } from "@/lib/password";

describe("SPRINT-052 site mute helpers", () => {
  it("microcopy e flash", () => {
    expect(MICROCOPY_ALERTS.siteMuteAction).toBe("Silenciar avisos");
    expect(MICROCOPY_ALERTS.siteMuteUnmute).toBe("Reativar avisos");
    expect(alertPrefKeyLabel(ALERT_PREF_KEY.siteMuted)).toBe(
      MICROCOPY_ALERTS.prefsKeySiteMuted,
    );
    expect(siteAlertMuteFlash("mute")).toBe(MICROCOPY_ALERTS.siteMutedOk);
    expect(siteAlertMuteFlash("unmute")).toBe(MICROCOPY_ALERTS.siteUnmutedOk);
    expect(siteAlertMuteFlash("other")).toBeNull();
  });
});

describe("SPRINT-067 collectMutedSiteIds", () => {
  it("intersecta mutes com sites permitidos; ignora fora do escopo", () => {
    expect(MICROCOPY_ALERTS.siteMuteListBadge).toBe("Avisos silenciados");
    const set = collectMutedSiteIds(
      [{ siteId: "a" }, { siteId: "x" }, { siteId: "b" }],
      ["a", "b", "c"],
    );
    expect([...set].sort()).toEqual(["a", "b"]);
    expect(collectMutedSiteIds([], ["a"]).size).toBe(0);
    expect(collectMutedSiteIds([{ siteId: "a" }], []).size).toBe(0);
  });
});

describe("SPRINT-052 mute por site na emissão", () => {
  const prisma = new PrismaClient();
  const suffix = `m${Date.now().toString(36)}`;
  let userA: string;
  let userB: string;
  let orgId: string;
  let site1: string;
  let site2: string;
  let incident1: string;
  let incident2: string;

  beforeAll(async () => {
    const passwordHash = await hashPassword("senha-teste-123");
    const a = await prisma.user.create({
      data: { email: `ma-${suffix}@test.local`, passwordHash },
    });
    const b = await prisma.user.create({
      data: { email: `mb-${suffix}@test.local`, passwordHash },
    });
    userA = a.id;
    userB = b.id;
    const org = await prisma.organization.create({
      data: {
        name: `Mute Org ${suffix}`,
        planCode: "DEVELOPER",
        maxSites: 5,
        maxInvestigationsPerMonth: 10,
        createdBy: userA,
      },
    });
    orgId = org.id;
    await prisma.membership.create({
      data: { userId: userA, organizationId: orgId, role: "owner" },
    });
    await prisma.membership.create({
      data: { userId: userB, organizationId: orgId, role: "member" },
    });
    const s1 = await prisma.site.create({
      data: {
        organizationId: orgId,
        name: "Site 1",
        hostnameNormalized: `m1-${suffix}.example.com`,
        urlDisplay: `https://m1-${suffix}.example.com`,
        authorizationScope: "teste",
        authorizationDeclared: true,
        authorizationVerified: true,
        authorizationStatus: "APPROVED",
        declaredByUserId: userA,
        active: true,
      },
    });
    const s2 = await prisma.site.create({
      data: {
        organizationId: orgId,
        name: "Site 2",
        hostnameNormalized: `m2-${suffix}.example.com`,
        urlDisplay: `https://m2-${suffix}.example.com`,
        authorizationScope: "teste",
        authorizationDeclared: true,
        authorizationVerified: true,
        authorizationStatus: "APPROVED",
        declaredByUserId: userA,
        active: true,
      },
    });
    site1 = s1.id;
    site2 = s2.id;
    const i1 = await prisma.siteIncident.create({
      data: {
        siteId: site1,
        organizationId: orgId,
        condition: "AVAILABILITY_FAILURE",
        status: "CONFIRMED",
        startedAt: new Date("2026-12-06T10:00:00.000Z"),
        confirmedAt: new Date("2026-12-06T10:00:00.000Z"),
      },
    });
    const i2 = await prisma.siteIncident.create({
      data: {
        siteId: site2,
        organizationId: orgId,
        condition: "AVAILABILITY_FAILURE",
        status: "CONFIRMED",
        startedAt: new Date("2026-12-06T10:00:00.000Z"),
        confirmedAt: new Date("2026-12-06T10:00:00.000Z"),
      },
    });
    incident1 = i1.id;
    incident2 = i2.id;
  });

  afterAll(async () => {
    await prisma.internalAlert.deleteMany({ where: { organizationId: orgId } });
    await prisma.alertEmission.deleteMany({ where: { organizationId: orgId } });
    await prisma.alertPreferenceChange.deleteMany({
      where: { organizationId: orgId },
    });
    await prisma.alertSiteMute.deleteMany({ where: { organizationId: orgId } });
    await prisma.siteIncident.deleteMany({ where: { organizationId: orgId } });
    await prisma.site.deleteMany({ where: { organizationId: orgId } });
    await prisma.membership.deleteMany({ where: { organizationId: orgId } });
    await prisma.organization.deleteMany({ where: { id: orgId } });
    await prisma.user.deleteMany({ where: { id: { in: [userA, userB] } } });
    await prisma.$disconnect();
  });

  it("padrão ativo; mute só afeta usuário+site; reativar sem reenvio", async () => {
    expect(await getSiteAlertMute(userA, orgId, site1)).toEqual({
      muted: false,
    });

    const t0 = new Date("2026-12-06T15:00:00.000Z");
    await prisma.$transaction((tx) =>
      emitInternalAlertsForIncident(tx, {
        organizationId: orgId,
        siteId: site1,
        incidentId: incident1,
        kind: ALERT_KIND.INCIDENT_CONFIRMED,
        now: t0,
      }),
    );
    const beforeMute = await prisma.internalAlert.count({
      where: { organizationId: orgId, userId: userA, siteId: site1 },
    });
    expect(beforeMute).toBe(1);

    const muted = await setSiteAlertMuted(userA, orgId, site1, true);
    expect(muted).toEqual({ muted: true, changed: true });
    expect(await getSiteAlertMute(userA, orgId, site1)).toEqual({
      muted: true,
    });

    const noop = await setSiteAlertMuted(userA, orgId, site1, true);
    expect(noop.changed).toBe(false);

    const hist = await prisma.alertPreferenceChange.findMany({
      where: {
        organizationId: orgId,
        userId: userA,
        preferenceKey: ALERT_PREF_KEY.siteMuted,
        siteId: site1,
      },
    });
    expect(hist).toHaveLength(1);
    expect(hist[0].previousValue).toBe(false);
    expect(hist[0].newValue).toBe(true);

    const t1 = new Date("2026-12-06T16:10:00.000Z");
    await prisma.$transaction((tx) =>
      emitInternalAlertsForIncident(tx, {
        organizationId: orgId,
        siteId: site1,
        incidentId: incident1,
        kind: ALERT_KIND.INCIDENT_RECOVERED,
        now: t1,
      }),
    );
    expect(
      await prisma.internalAlert.count({
        where: { organizationId: orgId, userId: userA, siteId: site1 },
      }),
    ).toBe(1);
    expect(
      await prisma.internalAlert.count({
        where: { organizationId: orgId, userId: userB, siteId: site1 },
      }),
    ).toBeGreaterThanOrEqual(1);

    await prisma.$transaction((tx) =>
      emitInternalAlertsForIncident(tx, {
        organizationId: orgId,
        siteId: site2,
        incidentId: incident2,
        kind: ALERT_KIND.INCIDENT_CONFIRMED,
        now: t1,
      }),
    );
    expect(
      await prisma.internalAlert.count({
        where: { organizationId: orgId, userId: userA, siteId: site2 },
      }),
    ).toBe(1);

    await setSiteAlertMuted(userA, orgId, site1, false);
    expect(await getSiteAlertMute(userA, orgId, site1)).toEqual({
      muted: false,
    });
    const afterUnmute = await prisma.internalAlert.count({
      where: { organizationId: orgId, userId: userA, siteId: site1 },
    });
    expect(afterUnmute).toBe(1);

    const t2 = new Date("2026-12-06T17:20:00.000Z");
    await prisma.$transaction((tx) =>
      emitInternalAlertsForIncident(tx, {
        organizationId: orgId,
        siteId: site1,
        incidentId: incident1,
        kind: ALERT_KIND.INCIDENT_CONFIRMED,
        now: t2,
      }),
    );
    expect(
      await prisma.internalAlert.count({
        where: { organizationId: orgId, userId: userA, siteId: site1 },
      }),
    ).toBe(2);
  });
});
