import { describe, expect, it } from "vitest";
import type { SiteObservation } from "@prisma/client";
import { aggregateSiteAvailabilityMetrics } from "@/lib/availability-metrics";
import type { OrgHealthExport, SiteHealthReport } from "@/lib/health-report";
import {
  AVAILABILITY,
  CLASSIFICATION,
  OBS_SOURCE,
} from "@/lib/health";
import {
  MICROCOPY_MANAGERIAL,
  buildOrgManagerialCsv,
  buildOrgManagerialReport,
  buildSiteManagerialRow,
  countsFromSiteMetrics,
  failureRatePercent,
  formatFailureRateDisplay,
  isOrgAdministrator,
} from "@/lib/managerial-report";

function obs(
  partial: Partial<SiteObservation> & {
    availabilityResult: string;
    classification: string;
    source: string;
    observedAt: Date;
    siteId?: string;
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

const windowStart = new Date("2026-12-05T03:00:00.000Z");
const windowEnd = new Date("2026-12-06T03:00:00.000Z");

function siteReport(
  siteId: string,
  siteName: string,
  observations: SiteObservation[],
): SiteHealthReport {
  return {
    organizationId: "org-1",
    siteId,
    siteName,
    windowStart,
    windowEnd,
    metrics: aggregateSiteAvailabilityMetrics(
      observations,
      "org-1",
      siteId,
      windowStart,
      windowEnd,
    ),
    incidents: [],
    maintenanceWindows: [],
    observations,
  };
}

describe("managerial-report", () => {
  it("isOrgAdministrator só owner", () => {
    expect(isOrgAdministrator("owner")).toBe(true);
    expect(isOrgAdministrator("reviewer")).toBe(false);
    expect(isOrgAdministrator("member")).toBe(false);
  });

  it("conta válidas/falhas no denominador de produto e ignora manutenção", () => {
    const report = siteReport("s1", "Alpha", [
      obs({
        siteId: "s1",
        source: OBS_SOURCE.SYNTHETIC,
        observedAt: new Date("2026-12-05T10:00:00.000Z"),
        availabilityResult: AVAILABILITY.UP,
        classification: CLASSIFICATION.HEALTHY,
      }),
      obs({
        siteId: "s1",
        source: OBS_SOURCE.SYNTHETIC,
        observedAt: new Date("2026-12-05T11:00:00.000Z"),
        availabilityResult: AVAILABILITY.DOWN,
        classification: CLASSIFICATION.CONFIRMED_FAILURE,
      }),
      obs({
        siteId: "s1",
        source: OBS_SOURCE.SYNTHETIC,
        observedAt: new Date("2026-12-05T12:00:00.000Z"),
        availabilityResult: AVAILABILITY.DOWN,
        classification: CLASSIFICATION.CONFIRMED_FAILURE,
        inMaintenance: true,
      }),
    ]);
    const counts = countsFromSiteMetrics(report.metrics);
    expect(counts.validChecks).toBe(2);
    expect(counts.failures).toBe(1);
    expect(failureRatePercent(2, 1).failureRatePercent).toBe(50);
  });

  it("distingue 0%, insuficiente e vazio", () => {
    expect(formatFailureRateDisplay(failureRatePercent(4, 0))).toBe(
      MICROCOPY_MANAGERIAL.rateZero,
    );
    expect(formatFailureRateDisplay(failureRatePercent(0, 0))).toBe(
      MICROCOPY_MANAGERIAL.insufficient,
    );
    expect(
      formatFailureRateDisplay({
        rateState: "EMPTY_ORG",
        failureRatePercent: null,
      }),
    ).toBe(MICROCOPY_MANAGERIAL.emptyOrg);
  });

  it("ordena falhas por taxa, depois zero falhas, depois sem válidas", () => {
    const highFail = siteReport("b", "Beta", [
      obs({
        siteId: "b",
        source: OBS_SOURCE.LOCAL,
        observedAt: new Date("2026-12-05T10:00:00.000Z"),
        availabilityResult: AVAILABILITY.DOWN,
        classification: CLASSIFICATION.CONFIRMED_FAILURE,
      }),
      obs({
        siteId: "b",
        source: OBS_SOURCE.LOCAL,
        observedAt: new Date("2026-12-05T11:00:00.000Z"),
        availabilityResult: AVAILABILITY.UP,
        classification: CLASSIFICATION.HEALTHY,
      }),
    ]);
    const midFail = siteReport("a", "Alpha", [
      obs({
        siteId: "a",
        source: OBS_SOURCE.LOCAL,
        observedAt: new Date("2026-12-05T10:00:00.000Z"),
        availabilityResult: AVAILABILITY.DOWN,
        classification: CLASSIFICATION.CONFIRMED_FAILURE,
      }),
      obs({
        siteId: "a",
        source: OBS_SOURCE.LOCAL,
        observedAt: new Date("2026-12-05T11:00:00.000Z"),
        availabilityResult: AVAILABILITY.UP,
        classification: CLASSIFICATION.HEALTHY,
      }),
      obs({
        siteId: "a",
        source: OBS_SOURCE.LOCAL,
        observedAt: new Date("2026-12-05T12:00:00.000Z"),
        availabilityResult: AVAILABILITY.UP,
        classification: CLASSIFICATION.HEALTHY,
      }),
      obs({
        siteId: "a",
        source: OBS_SOURCE.LOCAL,
        observedAt: new Date("2026-12-05T13:00:00.000Z"),
        availabilityResult: AVAILABILITY.UP,
        classification: CLASSIFICATION.HEALTHY,
      }),
    ]);
    const zeroFail = siteReport("c", "Charlie", [
      obs({
        siteId: "c",
        source: OBS_SOURCE.SYNTHETIC,
        observedAt: new Date("2026-12-05T10:00:00.000Z"),
        availabilityResult: AVAILABILITY.UP,
        classification: CLASSIFICATION.HEALTHY,
      }),
    ]);
    const noData = siteReport("d", "Delta", []);

    const exportData: OrgHealthExport = {
      organizationId: "org-1",
      organizationName: "Org Demo",
      windowStart,
      windowEnd,
      siteCount: 4,
      reports: [zeroFail, noData, midFail, highFail],
    };
    const managerial = buildOrgManagerialReport(exportData);
    expect(managerial.sites.map((s) => s.siteId)).toEqual([
      "b",
      "a",
      "c",
      "d",
    ]);
    expect(managerial.orgTotals.validChecks).toBe(2 + 4 + 1);
    expect(managerial.orgTotals.failures).toBe(1 + 1);
    expect(managerial.orgTotals.failureRatePercent).toBeCloseTo(
      (100 * 2) / 7,
      5,
    );
  });

  it("CSV espelha ordem e deixa taxa vazia quando insuficiente", () => {
    const withData = siteReport("s1", "Portal", [
      obs({
        siteId: "s1",
        source: OBS_SOURCE.SYNTHETIC,
        observedAt: new Date("2026-12-05T10:00:00.000Z"),
        availabilityResult: AVAILABILITY.DOWN,
        classification: CLASSIFICATION.CONFIRMED_FAILURE,
      }),
    ]);
    const insufficient = siteReport("s2", "Blog", []);
    const managerial = buildOrgManagerialReport({
      organizationId: "org-1",
      organizationName: "Org Demo",
      windowStart,
      windowEnd,
      siteCount: 2,
      reports: [insufficient, withData],
    });
    const csv = buildOrgManagerialCsv(managerial);
    expect(csv).toContain("timezone_display=America/Sao_Paulo");
    expect(csv).toContain("site_id,site_name,valid_checks,failures");
    const dataLines = csv
      .trim()
      .split("\n")
      .filter((l) => !l.startsWith("#") && !l.startsWith("site_id"));
    expect(dataLines[0]).toContain("s1,Portal,1,1,100");
    expect(dataLines[1]).toMatch(/^s2,Blog,0,0,,INSUFFICIENT$/);
    expect(buildSiteManagerialRow(insufficient).rateState).toBe("INSUFFICIENT");
  });

  it("org vazia: EMPTY_ORG e CSV só metadados", () => {
    const managerial = buildOrgManagerialReport({
      organizationId: "org-1",
      organizationName: "Vazia",
      windowStart,
      windowEnd,
      siteCount: 0,
      reports: [],
    });
    expect(managerial.orgTotals.rateState).toBe("EMPTY_ORG");
    const csv = buildOrgManagerialCsv(managerial);
    expect(csv).toContain("org_rate_state=EMPTY_ORG");
    expect(csv.trim().split("\n").filter((l) => !l.startsWith("#")).length).toBe(
      1,
    );
  });
});
