import { describe, expect, it } from "vitest";
import type { SiteIncident, SiteObservation } from "@prisma/client";
import type { SiteHealthSummary } from "@/lib/health";
import { CLASSIFICATION } from "@/lib/health";
import {
  HEALTH_RECENT_WINDOW_MS,
  buildSiteHealthHomeRow,
  computeObservationFreshness,
  detectHealthDivergences,
  freshnessBadgeClass,
} from "@/lib/health-home-summary";

const now = new Date("2026-12-06T17:00:00.000Z");

function obs(
  partial: Partial<SiteObservation> & {
    id: string;
    observedAt: Date;
    classification: string;
  },
): SiteObservation {
  return {
    siteId: "s1",
    organizationId: "org1",
    availabilityResult: "UP",
    durationMs: null,
    source: "SYNTHETIC",
    note: null,
    inMaintenance: false,
    createdAt: new Date(),
    ...partial,
  };
}

function summary(
  partial: Partial<SiteHealthSummary> & { siteId: string },
): SiteHealthSummary {
  return {
    eligible: true,
    latest: null,
    latestBySource: [],
    openIncident: null,
    ...partial,
  };
}

describe("computeObservationFreshness", () => {
  it("MISSING sem observação", () => {
    expect(computeObservationFreshness(null, now).kind).toBe("MISSING");
  });

  it("RECENT no limite de 24h inclusive", () => {
    const at = new Date(now.getTime() - HEALTH_RECENT_WINDOW_MS);
    expect(computeObservationFreshness(at, now).kind).toBe("RECENT");
  });

  it("STALE além de 24h", () => {
    const at = new Date(now.getTime() - HEALTH_RECENT_WINDOW_MS - 1);
    const f = computeObservationFreshness(at, now);
    expect(f.kind).toBe("STALE");
    expect(f.lastObservedAt).toEqual(at);
  });
});

describe("freshnessBadgeClass", () => {
  it("classes distintas para RECENT, STALE e MISSING", () => {
    expect(freshnessBadgeClass("RECENT")).toContain("freshness-recent");
    expect(freshnessBadgeClass("STALE")).toContain("freshness-stale");
    expect(freshnessBadgeClass("MISSING")).toContain("freshness-missing");
    expect(freshnessBadgeClass("MISSING")).not.toBe(
      freshnessBadgeClass("STALE"),
    );
  });
});

describe("buildSiteHealthHomeRow", () => {
  it("não usa lacuna como classificação de saúde", () => {
    const row = buildSiteHealthHomeRow(
      summary({ siteId: "s1", latest: null }),
      now,
    );
    expect(row.classificationCode).toBeNull();
    expect(row.freshness.kind).toBe("MISSING");
  });

  it("mantém classificação mesmo com observação STALE", () => {
    const latest = obs({
      id: "o1",
      classification: CLASSIFICATION.CONFIRMED_FAILURE,
      availabilityResult: "DOWN",
      observedAt: new Date(now.getTime() - HEALTH_RECENT_WINDOW_MS - 60_000),
    });
    const row = buildSiteHealthHomeRow(
      summary({ siteId: "s1", latest }),
      now,
    );
    expect(row.freshness.kind).toBe("STALE");
    expect(row.classificationCode).toBe(CLASSIFICATION.CONFIRMED_FAILURE);
  });

  it("sinaliza divergência incidente × observação saudável", () => {
    const latest = obs({
      id: "o1",
      classification: CLASSIFICATION.HEALTHY,
      observedAt: now,
    });
    const openIncident = {
      id: "i1",
      status: "OPEN",
      startedAt: new Date(now.getTime() - 3_600_000),
    } as SiteIncident;
    const row = buildSiteHealthHomeRow(
      summary({ siteId: "s1", latest, openIncident }),
      now,
    );
    expect(row.divergences.some((d) => d.kind === "INCIDENT_VS_OBSERVATION")).toBe(
      true,
    );
  });

  it("sinaliza conflito entre fontes LOCAL e SYNTHETIC", () => {
    const syn = obs({
      id: "o1",
      source: "SYNTHETIC",
      classification: CLASSIFICATION.CONFIRMED_FAILURE,
      availabilityResult: "DOWN",
      observedAt: now,
    });
    const loc = obs({
      id: "o2",
      source: "LOCAL",
      classification: CLASSIFICATION.HEALTHY,
      availabilityResult: "UP",
      observedAt: now,
    });
    const divs = detectHealthDivergences(syn, null, [
      {
        source: "SYNTHETIC",
        classification: syn.classification,
        observedAt: syn.observedAt,
      },
      {
        source: "LOCAL",
        classification: loc.classification,
        observedAt: loc.observedAt,
      },
    ]);
    expect(divs.some((d) => d.kind === "SOURCE_CONFLICT")).toBe(true);
  });
});
