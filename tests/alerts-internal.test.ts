import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { PrismaClient } from "@prisma/client";
import {
  ALERT_KIND,
  ALERT_READ_RETENTION_DAYS,
  countUnreadAlerts,
  listAlertsForUser,
  markAlertFalsePositive,
  markAlertRead,
  purgeExpiredReadAlerts,
  setAlertPreferences,
} from "../src/lib/alerts";
import { AUTH_STATUS } from "../src/lib/authorization";
import { AVAILABILITY, recordSyntheticObservation } from "../src/lib/health";
import { hashPassword } from "../src/lib/password";

const prisma = new PrismaClient();
const suffix = Date.now().toString(36);

describe("SPRINT-007 alertas internos", () => {
  let ownerId: string;
  let memberId: string;
  let outsiderId: string;
  let orgId: string;
  let otherOrgId: string;
  let siteId: string;

  beforeAll(async () => {
    const passwordHash = await hashPassword("senha-teste-123");
    const owner = await prisma.user.create({
      data: { email: `al-owner-${suffix}@test.local`, passwordHash },
    });
    const member = await prisma.user.create({
      data: { email: `al-member-${suffix}@test.local`, passwordHash },
    });
    const outsider = await prisma.user.create({
      data: { email: `al-out-${suffix}@test.local`, passwordHash },
    });
    ownerId = owner.id;
    memberId = member.id;
    outsiderId = outsider.id;

    const org = await prisma.organization.create({
      data: {
        name: `Alert Org ${suffix}`,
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
    await prisma.membership.create({
      data: { userId: memberId, organizationId: orgId, role: "member" },
    });

    const other = await prisma.organization.create({
      data: {
        name: `Alert Other ${suffix}`,
        planCode: "DEVELOPER",
        maxSites: 3,
        maxInvestigationsPerMonth: 10,
        createdBy: outsiderId,
      },
    });
    otherOrgId = other.id;
    await prisma.membership.create({
      data: {
        userId: outsiderId,
        organizationId: otherOrgId,
        role: "owner",
      },
    });

    const site = await prisma.site.create({
      data: {
        organizationId: orgId,
        name: "Alert Site",
        hostnameNormalized: `al-${suffix}.example.com`,
        urlDisplay: `https://al-${suffix}.example.com`,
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
    siteId = site.id;
  });

  afterAll(async () => {
    await prisma.internalAlert.deleteMany({
      where: { organizationId: { in: [orgId, otherOrgId] } },
    });
    await prisma.alertEmission.deleteMany({
      where: { organizationId: { in: [orgId, otherOrgId] } },
    });
    await prisma.alertPreference.deleteMany({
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
      where: { id: { in: [ownerId, memberId, outsiderId] } },
    });
    await prisma.$disconnect();
  });

  it("A1: confirmação e recuperação geram avisos; suspeita não", async () => {
    const t0 = new Date("2026-12-05T18:00:00.000Z");
    await recordSyntheticObservation(ownerId, orgId, siteId, {
      availabilityResult: AVAILABILITY.DOWN,
      observedAt: t0,
    });
    let alerts = await listAlertsForUser(ownerId, orgId);
    expect(alerts).toHaveLength(0);

    await recordSyntheticObservation(ownerId, orgId, siteId, {
      availabilityResult: AVAILABILITY.DOWN,
      observedAt: new Date(t0.getTime() + 60_000),
    });
    alerts = await listAlertsForUser(ownerId, orgId);
    expect(alerts.some((a) => a.kind === ALERT_KIND.INCIDENT_CONFIRMED)).toBe(
      true,
    );
    expect(alerts.every((a) => a.source === "SYNTHETIC")).toBe(true);

    const memberAlerts = await listAlertsForUser(memberId, orgId);
    expect(
      memberAlerts.some((a) => a.kind === ALERT_KIND.INCIDENT_CONFIRMED),
    ).toBe(true);

    await recordSyntheticObservation(ownerId, orgId, siteId, {
      availabilityResult: AVAILABILITY.UP,
      observedAt: new Date(t0.getTime() + 120_000),
    });
    alerts = await listAlertsForUser(ownerId, orgId);
    expect(alerts.some((a) => a.kind === ALERT_KIND.INCIDENT_RECOVERED)).toBe(
      true,
    );
  });

  it("A2/A3: dedup + preferência off + isolamento", async () => {
    await setAlertPreferences(memberId, orgId, {
      notifyConfirmed: false,
      notifyRecovered: true,
    });

    const site2 = await prisma.site.create({
      data: {
        organizationId: orgId,
        name: "Alert Site 2",
        hostnameNormalized: `al2-${suffix}.example.com`,
        urlDisplay: `https://al2-${suffix}.example.com`,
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
    const t0 = new Date("2026-12-05T19:00:00.000Z");
    await recordSyntheticObservation(ownerId, orgId, site2.id, {
      availabilityResult: AVAILABILITY.DOWN,
      observedAt: t0,
    });
    await recordSyntheticObservation(ownerId, orgId, site2.id, {
      availabilityResult: AVAILABILITY.DOWN,
      observedAt: new Date(t0.getTime() + 60_000),
    });

    const memberUnread = await countUnreadAlerts(memberId, orgId);
    const ownerList = await listAlertsForUser(ownerId, orgId, "unread");
    const confirmedForSite2 = ownerList.filter(
      (a) =>
        a.siteId === site2.id && a.kind === ALERT_KIND.INCIDENT_CONFIRMED,
    );
    expect(confirmedForSite2).toHaveLength(1);
    expect(
      (await listAlertsForUser(memberId, orgId)).some(
        (a) =>
          a.siteId === site2.id && a.kind === ALERT_KIND.INCIDENT_CONFIRMED,
      ),
    ).toBe(false);

    // reprocess DOWN com incidente já confirmado não é evento elegível (sem novo emit)
    const before = await prisma.internalAlert.count({
      where: { userId: ownerId, siteId: site2.id },
    });
    await recordSyntheticObservation(ownerId, orgId, site2.id, {
      availabilityResult: AVAILABILITY.DOWN,
      observedAt: new Date(t0.getTime() + 90_000),
    });
    const after = await prisma.internalAlert.count({
      where: { userId: ownerId, siteId: site2.id },
    });
    expect(after).toBe(before);

    await expect(
      listAlertsForUser(outsiderId, orgId),
    ).rejects.toThrow("FORBIDDEN_ORG");
    expect(memberUnread.status).toBe("OK");
    if (memberUnread.status === "OK") {
      expect(memberUnread.count).toBeGreaterThanOrEqual(0);
    }
  });

  it("A2: retenção 90 dias e não recria após purge", async () => {
    const alerts = await listAlertsForUser(ownerId, orgId);
    const one = alerts[0];
    expect(one).toBeTruthy();
    await markAlertRead(ownerId, orgId, one.id);
    await prisma.internalAlert.update({
      where: { id: one.id },
      data: {
        readAt: new Date(
          Date.now() - (ALERT_READ_RETENTION_DAYS + 1) * 86400_000,
        ),
      },
    });
    const purged = await purgeExpiredReadAlerts(orgId, ownerId);
    expect(purged).toBeGreaterThanOrEqual(1);
    const gone = await prisma.internalAlert.findUnique({
      where: { id: one.id },
    });
    expect(gone).toBeNull();
    // controle de janela permanece após purge do aviso
    const emission = await prisma.alertEmission.findUnique({
      where: {
        userId_dedupeKey: { userId: ownerId, dedupeKey: one.dedupeKey },
      },
    });
    expect(emission).toBeTruthy();
    expect(emission?.windowStartedAt).toBeTruthy();
  });

  it("S049: falso positivo idempotente; preserva readAt; isolamento", async () => {
    const alerts = await listAlertsForUser(memberId, orgId);
    const target = alerts.find((a) => !a.falsePositiveAt) ?? alerts[0];
    expect(target).toBeTruthy();
    const beforeRead = target.readAt;

    const t0 = new Date("2026-12-06T18:00:00.000Z");
    const first = await markAlertFalsePositive(
      memberId,
      orgId,
      target.id,
      t0,
    );
    expect(first.falsePositiveAt?.toISOString()).toBe(t0.toISOString());
    expect(first.readAt?.getTime() ?? null).toBe(beforeRead?.getTime() ?? null);

    const t1 = new Date("2026-12-06T19:00:00.000Z");
    const second = await markAlertFalsePositive(
      memberId,
      orgId,
      target.id,
      t1,
    );
    expect(second.falsePositiveAt?.toISOString()).toBe(t0.toISOString());

    await expect(
      markAlertFalsePositive(outsiderId, orgId, target.id),
    ).rejects.toThrow(/FORBIDDEN_ORG|ALERT_NOT_FOUND/);

    await expect(
      markAlertFalsePositive(ownerId, otherOrgId, target.id),
    ).rejects.toThrow(/FORBIDDEN_ORG|ALERT_NOT_FOUND/);

    const unreadBefore = await countUnreadAlerts(memberId, orgId);
    expect(unreadBefore.status).toBe("OK");
  });
});

