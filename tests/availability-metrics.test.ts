import { describe, expect, it } from "vitest";
import type { SiteObservation } from "@prisma/client";
import {
  aggregateObservationsForSource,
  aggregateSiteAvailabilityMetrics,
  isInconclusiveObservation,
  resolveMetricsWindow,
} from "@/lib/availability-metrics";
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
    durationMs: partial.durationMs ?? null,
    source: partial.source,
    classification: partial.classification,
    note: partial.note ?? null,
    inMaintenance: partial.inMaintenance ?? false,
    createdAt: partial.createdAt ?? partial.observedAt,
  };
}

describe("availability-metrics", () => {
  const end = new Date("2026-12-06T03:00:00.000Z");
  const start = new Date("2026-12-05T03:00:00.000Z");

  it("resolveMetricsWindow default 24h", () => {
    const w = resolveMetricsWindow({ windowEnd: end });
    expect(w.windowEnd).toEqual(end);
    expect(w.windowStart.getTime()).toBe(end.getTime() - 24 * 60 * 60 * 1000);
  });

  it("inconclusivo por classification ou resultado", () => {
    expect(
      isInconclusiveObservation({
        classification: CLASSIFICATION.INCONCLUSIVE,
        availabilityResult: AVAILABILITY.UP,
      }),
    ).toBe(true);
    expect(
      isInconclusiveObservation({
        classification: CLASSIFICATION.HEALTHY,
        availabilityResult: AVAILABILITY.TIMEOUT_AMBIGUOUS,
      }),
    ).toBe(true);
    expect(
      isInconclusiveObservation({
        classification: CLASSIFICATION.HEALTHY,
        availabilityResult: AVAILABILITY.UP,
      }),
    ).toBe(false);
  });

  it("NO_DATA quando janela vazia", () => {
    const m = aggregateObservationsForSource([], OBS_SOURCE.SYNTHETIC, start, end);
    expect(m.windowState).toBe("NO_DATA");
    expect(m.availabilityRatio).toBeNull();
    expect(m.totalCount).toBe(0);
  });

  it("ONLY_INCONCLUSIVE não calcula disponibilidade", () => {
    const rows = [
      obs({
        source: OBS_SOURCE.LOCAL,
        observedAt: new Date("2026-12-05T12:00:00.000Z"),
        availabilityResult: AVAILABILITY.TIMEOUT_AMBIGUOUS,
        classification: CLASSIFICATION.INCONCLUSIVE,
        durationMs: 9000,
      }),
    ];
    const m = aggregateObservationsForSource(rows, OBS_SOURCE.LOCAL, start, end);
    expect(m.windowState).toBe("ONLY_INCONCLUSIVE");
    expect(m.inconclusiveCount).toBe(1);
    expect(m.conclusiveCount).toBe(0);
    expect(m.availabilityRatio).toBeNull();
  });

  it("exclui inconclusivos do denominador", () => {
    const rows = [
      obs({
        source: OBS_SOURCE.SYNTHETIC,
        observedAt: new Date("2026-12-05T10:00:00.000Z"),
        availabilityResult: AVAILABILITY.UP,
        classification: CLASSIFICATION.HEALTHY,
        durationMs: 100,
      }),
      obs({
        source: OBS_SOURCE.SYNTHETIC,
        observedAt: new Date("2026-12-05T11:00:00.000Z"),
        availabilityResult: AVAILABILITY.DOWN,
        classification: CLASSIFICATION.CONFIRMED_FAILURE,
        durationMs: 5000,
      }),
      obs({
        source: OBS_SOURCE.SYNTHETIC,
        observedAt: new Date("2026-12-05T12:00:00.000Z"),
        availabilityResult: AVAILABILITY.RESTRICTED,
        classification: CLASSIFICATION.INCONCLUSIVE,
        durationMs: null,
      }),
    ];
    const m = aggregateObservationsForSource(
      rows,
      OBS_SOURCE.SYNTHETIC,
      start,
      end,
    );
    expect(m.windowState).toBe("HAS_METRICS");
    expect(m.totalCount).toBe(3);
    expect(m.conclusiveCount).toBe(2);
    expect(m.inconclusiveCount).toBe(1);
    expect(m.upCount).toBe(1);
    expect(m.downCount).toBe(1);
    expect(m.availabilityRatio).toBe(0.5);
    expect(m.latencyMs.avg).toBe(2550);
  });

  it("separa LOCAL e SYNTHETIC", () => {
    const rows = [
      obs({
        source: OBS_SOURCE.SYNTHETIC,
        observedAt: new Date("2026-12-05T10:00:00.000Z"),
        availabilityResult: AVAILABILITY.UP,
        classification: CLASSIFICATION.HEALTHY,
        durationMs: 100,
      }),
      obs({
        source: OBS_SOURCE.LOCAL,
        observedAt: new Date("2026-12-05T10:05:00.000Z"),
        availabilityResult: AVAILABILITY.DOWN,
        classification: CLASSIFICATION.CONFIRMED_FAILURE,
        durationMs: 200,
      }),
    ];
    const site = aggregateSiteAvailabilityMetrics(
      rows,
      "org-1",
      "site-1",
      start,
      end,
    );
    const syn = site.bySource.find((s) => s.source === OBS_SOURCE.SYNTHETIC)!;
    const loc = site.bySource.find((s) => s.source === OBS_SOURCE.LOCAL)!;
    expect(syn.availabilityRatio).toBe(1);
    expect(loc.availabilityRatio).toBe(0);
    expect(syn.totalCount).toBe(1);
    expect(loc.totalCount).toBe(1);
  });
});
