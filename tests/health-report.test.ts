import { describe, expect, it } from "vitest";
import type {
  MaintenanceWindow,
  SiteIncident,
  SiteObservation,
} from "@prisma/client";
import {
  aggregateSiteAvailabilityMetrics,
} from "@/lib/availability-metrics";
import {
  MICROCOPY_REPORT,
  buildSiteHealthCsv,
  type SiteHealthReport,
} from "@/lib/health-report";
import {
  AVAILABILITY,
  CLASSIFICATION,
  OBS_SOURCE,
} from "@/lib/health";

function obs(
  partial: Partial<SiteObservation> & {
    availabilityResult: string;
    classification: string;
    source: string;
    observedAt: Date;
  },
): SiteObservation {
  return {
    id: partial.id ?? Math.random().toString(36).slice(2),
    siteId: partial.siteId ?? "site-1",
    organizationId: partial.organizationId ?? "org-1",
    observedAt: partial.observedAt,
    availabilityResult: partial.availabilityResult,
    durationMs: partial.durationMs ?? 120,
    source: partial.source,
    classification: partial.classification,
    note: partial.note ?? null,
    inMaintenance: partial.inMaintenance ?? false,
    createdAt: partial.createdAt ?? partial.observedAt,
  };
}

function baseReport(
  overrides: Partial<SiteHealthReport> = {},
): SiteHealthReport {
  const windowEnd = new Date("2026-12-06T03:00:00.000Z");
  const windowStart = new Date("2026-12-05T03:00:00.000Z");
  const observations = overrides.observations ?? [];
  const metrics =
    overrides.metrics ??
    aggregateSiteAvailabilityMetrics(
      observations,
      "org-1",
      "site-1",
      windowStart,
      windowEnd,
    );
  return {
    organizationId: "org-1",
    siteId: "site-1",
    siteName: "Portal Demo",
    windowStart,
    windowEnd,
    metrics,
    incidents: overrides.incidents ?? [],
    maintenanceWindows: overrides.maintenanceWindows ?? [],
    observations,
    ...overrides,
  };
}

describe("health-report CSV", () => {
  it("marca NO_DATA e referência America/Sao_Paulo", () => {
    const csv = buildSiteHealthCsv(baseReport());
    expect(csv).toContain(`timezone_display=${MICROCOPY_REPORT.tz}`);
    expect(csv).toContain(MICROCOPY_REPORT.noData);
    expect(csv).toContain("section,source_or_type");
    expect(csv).not.toContain("decisionNote");
    expect(csv).not.toContain("evidenceRef");
  });

  it("distingue incidente e manutenção e preserva inMaintenance", () => {
    const windowStart = new Date("2026-12-05T03:00:00.000Z");
    const windowEnd = new Date("2026-12-06T03:00:00.000Z");
    const observations = [
      obs({
        source: OBS_SOURCE.SYNTHETIC,
        observedAt: new Date("2026-12-05T12:00:00.000Z"),
        availabilityResult: AVAILABILITY.UP,
        classification: CLASSIFICATION.HEALTHY,
        inMaintenance: false,
      }),
      obs({
        source: OBS_SOURCE.SYNTHETIC,
        observedAt: new Date("2026-12-05T13:00:00.000Z"),
        availabilityResult: AVAILABILITY.DOWN,
        classification: CLASSIFICATION.CONFIRMED_FAILURE,
        inMaintenance: true,
      }),
    ];
    const incident: SiteIncident = {
      id: "inc-1",
      siteId: "site-1",
      organizationId: "org-1",
      condition: "AVAILABILITY_FAILURE",
      status: "CONFIRMED",
      startedAt: new Date("2026-12-05T14:00:00.000Z"),
      confirmedAt: new Date("2026-12-05T14:05:00.000Z"),
      recoveredAt: null,
      uncertaintyNote: null,
      createdAt: new Date("2026-12-05T14:00:00.000Z"),
      updatedAt: new Date("2026-12-05T14:05:00.000Z"),
    };
    const window: MaintenanceWindow = {
      id: "mw-1",
      siteId: "site-1",
      organizationId: "org-1",
      startsAt: new Date("2026-12-05T12:30:00.000Z"),
      endsAt: new Date("2026-12-05T15:00:00.000Z"),
      reason: "deploy",
      createdByUserId: "u1",
      updatedByUserId: null,
      canceledAt: null,
      canceledByUserId: null,
      createdAt: new Date("2026-12-05T12:00:00.000Z"),
      updatedAt: new Date("2026-12-05T12:00:00.000Z"),
    };

    const csv = buildSiteHealthCsv(
      baseReport({
        windowStart,
        windowEnd,
        observations,
        incidents: [incident],
        maintenanceWindows: [window],
      }),
    );

    expect(csv).toContain("incident,INCIDENT,CONFIRMED");
    expect(csv).toContain("maintenance,MAINTENANCE,WINDOW");
    expect(csv).toContain("in_maintenance");
    expect(csv).toMatch(/observation,SYNTHETIC,,,,,,,,,.*,DOWN,CONFIRMED_FAILURE,true,/);
    expect(csv).not.toContain("inc-1");
    expect(csv).not.toContain("mw-1");
  });

  it("ONLY_INCONCLUSIVE aparece no CSV", () => {
    const observations = [
      obs({
        source: OBS_SOURCE.LOCAL,
        observedAt: new Date("2026-12-05T12:00:00.000Z"),
        availabilityResult: AVAILABILITY.TIMEOUT_AMBIGUOUS,
        classification: CLASSIFICATION.INCONCLUSIVE,
      }),
    ];
    const csv = buildSiteHealthCsv(baseReport({ observations }));
    expect(csv).toContain(MICROCOPY_REPORT.onlyInconclusive);
  });
});
