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
  ORG_EXPORT_MAX_DATA_ROWS,
  ORG_EXPORT_MAX_SITES,
  OrgExportLimitError,
  assertOrgExportWithinLimits,
  buildOrgHealthCsv,
  buildSiteHealthCsv,
  countSiteHealthCsvDataRows,
  type OrgHealthExport,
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
  const siteId = overrides.siteId ?? "site-1";
  const metrics =
    overrides.metrics ??
    aggregateSiteAvailabilityMetrics(
      observations,
      "org-1",
      siteId,
      windowStart,
      windowEnd,
    );
  return {
    organizationId: "org-1",
    siteId,
    siteName: overrides.siteName ?? "Portal Demo",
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
  it("marca NO_DATA, site_name e America/Sao_Paulo", () => {
    const csv = buildSiteHealthCsv(baseReport());
    expect(csv).toContain(`timezone_display=${MICROCOPY_REPORT.tz}`);
    expect(csv).toContain(MICROCOPY_REPORT.noData);
    expect(csv).toContain("site_name,section,source_or_type");
    expect(csv).toContain("Portal Demo,empty,ALL,NO_DATA");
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

    expect(csv).toContain("Portal Demo,incident,INCIDENT,CONFIRMED");
    expect(csv).toContain("Portal Demo,maintenance,MAINTENANCE,WINDOW");
    expect(csv).toContain("in_maintenance");
    expect(csv).toMatch(
      /Portal Demo,observation,SYNTHETIC,,,,,,,,,.*,DOWN,CONFIRMED_FAILURE,true,/,
    );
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

describe("org consolidated CSV", () => {
  it("org sem sites = só cabeçalho", () => {
    const empty: OrgHealthExport = {
      organizationId: "org-1",
      organizationName: "Acme",
      windowStart: new Date("2026-12-05T03:00:00.000Z"),
      windowEnd: new Date("2026-12-06T03:00:00.000Z"),
      siteCount: 0,
      reports: [],
    };
    const csv = buildOrgHealthCsv(empty);
    expect(csv).toContain("organization=Acme");
    expect(csv).toContain("site_count=0");
    expect(csv).toContain("site_name,section");
    expect(csv.trim().split("\n").length).toBe(5);
  });

  it("consolida site_name de múltiplos sites", () => {
    const a = baseReport({ siteId: "a", siteName: "Alpha" });
    const b = baseReport({
      siteId: "b",
      siteName: "Beta",
      observations: [
        obs({
          siteId: "b",
          source: OBS_SOURCE.LOCAL,
          observedAt: new Date("2026-12-05T12:00:00.000Z"),
          availabilityResult: AVAILABILITY.TIMEOUT_AMBIGUOUS,
          classification: CLASSIFICATION.INCONCLUSIVE,
        }),
      ],
    });
    const csv = buildOrgHealthCsv({
      organizationId: "org-1",
      organizationName: "Acme",
      windowStart: a.windowStart,
      windowEnd: a.windowEnd,
      siteCount: 2,
      reports: [a, b],
    });
    expect(csv).toContain("Alpha,empty,ALL,NO_DATA");
    expect(csv).toContain(MICROCOPY_REPORT.onlyInconclusive);
    expect(csv).toContain("Beta,metrics");
  });

  it("bloqueia limites sem parcial", () => {
    expect(() =>
      assertOrgExportWithinLimits(ORG_EXPORT_MAX_SITES + 1, 0),
    ).toThrow(OrgExportLimitError);
    try {
      assertOrgExportWithinLimits(ORG_EXPORT_MAX_SITES + 1, 0);
    } catch (e) {
      expect(e).toBeInstanceOf(OrgExportLimitError);
      expect((e as OrgExportLimitError).code).toBe("TOO_MANY_SITES");
    }
    expect(() =>
      assertOrgExportWithinLimits(1, ORG_EXPORT_MAX_DATA_ROWS + 1),
    ).toThrow(OrgExportLimitError);
  });

  it("countSiteHealthCsvDataRows alinha com NO_DATA", () => {
    expect(countSiteHealthCsvDataRows(baseReport())).toBe(3); // 2 sources + empty
  });
});
