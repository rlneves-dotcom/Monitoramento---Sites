import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { PrismaClient } from "@prisma/client";
import {
  ALERT_DEDUPE_WINDOW_MS,
  ALERT_KIND,
  MICROCOPY_ALERTS,
  emitInternalAlertsForIncident,
  isWithinAlertWindow,
} from "@/lib/alerts";
import { hashPassword } from "@/lib/password";

describe("SPRINT-036 alert window", () => {
  it("dentro de 60 min agrupa; no limite exato a janela já expirou", () => {
    const start = new Date("2026-12-06T12:00:00.000Z");
    const almost = new Date(start.getTime() + ALERT_DEDUPE_WINDOW_MS - 1);
    const exact = new Date(start.getTime() + ALERT_DEDUPE_WINDOW_MS);
    const after = new Date(start.getTime() + ALERT_DEDUPE_WINDOW_MS + 1);
    expect(isWithinAlertWindow(start, almost)).toBe(true);
    expect(isWithinAlertWindow(start, exact)).toBe(false);
    expect(isWithinAlertWindow(start, after)).toBe(false);
  });

  it("microcopy de ocorrências agrupadas", () => {
    expect(MICROCOPY_ALERTS.groupedTitle).toBe("Ocorrências agrupadas");
    expect(MICROCOPY_ALERTS.groupedHint).toMatch(/60 minutos/i);
    expect(ALERT_DEDUPE_WINDOW_MS).toBe(60 * 60 * 1000);
  });
});

describe("SPRINT-036 emit agrupamento e nova janela", () => {
  const prisma = new PrismaClient();
  const suffix = `w${Date.now().toString(36)}`;
  let userId: string;
  let orgId: string;
  let siteId: string;
  let incidentId: string;

  beforeAll(async () => {
    const passwordHash = await hashPassword("senha-teste-123");
    const user = await prisma.user.create({
      data: { email: `aw-${suffix}@test.local`, passwordHash },
    });
    userId = user.id;
    const org = await prisma.organization.create({
      data: {
        name: `AW Org ${suffix}`,
        planCode: "DEVELOPER",
        maxSites: 3,
        maxInvestigationsPerMonth: 10,
        createdBy: userId,
      },
    });
    orgId = org.id;
    await prisma.membership.create({
      data: { userId, organizationId: orgId, role: "owner" },
    });
    const site = await prisma.site.create({
      data: {
        organizationId: orgId,
        name: "AW Site",
        hostnameNormalized: `aw-${suffix}.example.com`,
        urlDisplay: `https://aw-${suffix}.example.com`,
        authorizationScope: "teste",
        authorizationDeclared: true,
        authorizationVerified: true,
        authorizationStatus: "APPROVED",
        declaredByUserId: userId,
        active: true,
      },
    });
    siteId = site.id;
    const incident = await prisma.siteIncident.create({
      data: {
        siteId,
        organizationId: orgId,
        condition: "AVAILABILITY_FAILURE",
        status: "CONFIRMED",
        startedAt: new Date("2026-12-06T10:00:00.000Z"),
        confirmedAt: new Date("2026-12-06T10:00:00.000Z"),
      },
    });
    incidentId = incident.id;
  });

  afterAll(async () => {
    await prisma.internalAlert.deleteMany({ where: { organizationId: orgId } });
    await prisma.alertEmission.deleteMany({ where: { organizationId: orgId } });
    await prisma.siteIncident.deleteMany({ where: { organizationId: orgId } });
    await prisma.site.deleteMany({ where: { organizationId: orgId } });
    await prisma.membership.deleteMany({ where: { organizationId: orgId } });
    await prisma.organization.deleteMany({ where: { id: orgId } });
    await prisma.user.deleteMany({ where: { id: userId } });
    await prisma.$disconnect();
  });

  it("primeira emissão cria; segunda na janela agrupa; após 60 min nova emissão", async () => {
    const t0 = new Date("2026-12-06T14:00:00.000Z");
    await prisma.$transaction((tx) =>
      emitInternalAlertsForIncident(tx, {
        organizationId: orgId,
        siteId,
        incidentId,
        kind: ALERT_KIND.INCIDENT_CONFIRMED,
        now: t0,
      }),
    );
    let alerts = await prisma.internalAlert.findMany({
      where: { userId, incidentId },
    });
    expect(alerts).toHaveLength(1);
    expect(alerts[0].groupedCount).toBe(1);
    const windowStart = (
      await prisma.alertEmission.findUniqueOrThrow({
        where: {
          userId_dedupeKey: {
            userId,
            dedupeKey: `${incidentId}|${ALERT_KIND.INCIDENT_CONFIRMED}`,
          },
        },
      })
    ).windowStartedAt;

    await prisma.$transaction((tx) =>
      emitInternalAlertsForIncident(tx, {
        organizationId: orgId,
        siteId,
        incidentId,
        kind: ALERT_KIND.INCIDENT_CONFIRMED,
        now: new Date(t0.getTime() + 30 * 60 * 1000),
      }),
    );
    alerts = await prisma.internalAlert.findMany({
      where: { userId, incidentId },
    });
    expect(alerts).toHaveLength(1);
    expect(alerts[0].groupedCount).toBe(2);
    const mid = await prisma.alertEmission.findUniqueOrThrow({
      where: {
        userId_dedupeKey: {
          userId,
          dedupeKey: `${incidentId}|${ALERT_KIND.INCIDENT_CONFIRMED}`,
        },
      },
    });
    expect(mid.windowStartedAt.getTime()).toBe(windowStart.getTime());

    await prisma.$transaction((tx) =>
      emitInternalAlertsForIncident(tx, {
        organizationId: orgId,
        siteId,
        incidentId,
        kind: ALERT_KIND.INCIDENT_CONFIRMED,
        now: new Date(t0.getTime() + ALERT_DEDUPE_WINDOW_MS),
      }),
    );
    alerts = await prisma.internalAlert.findMany({
      where: { userId, incidentId },
      orderBy: { createdAt: "asc" },
    });
    expect(alerts).toHaveLength(2);
    expect(alerts[1].groupedCount).toBe(1);
  });
});
