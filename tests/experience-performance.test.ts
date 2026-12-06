import { describe, expect, it } from "vitest";
import {
  EXPERIENCE_MIN_SAMPLES,
  EXPERIENCE_TREND,
  computeExperienceTrend,
  isValidDurationMs,
} from "@/lib/experience-performance";
import {
  METRICS_DEFAULT_WINDOW_HOURS,
  METRICS_LATENCY_POINTS_CAP,
} from "@/lib/availability-metrics";
import { OBS_SOURCE } from "@/lib/health";

describe("experience-performance", () => {
  const base = new Date("2026-12-06T12:00:00.000Z");

  function localPoints(durations: Array<number | null>, start = base) {
    return durations.map((durationMs, i) => ({
      source: OBS_SOURCE.LOCAL,
      observedAt: new Date(start.getTime() + i * 60_000),
      durationMs,
    }));
  }

  it("reusa janela 24h e teto 12 da SPRINT-011; mín. 5 amostras", () => {
    expect(METRICS_DEFAULT_WINDOW_HOURS).toBe(24);
    expect(METRICS_LATENCY_POINTS_CAP).toBe(12);
    expect(EXPERIENCE_MIN_SAMPLES).toBe(5);
  });

  it("descarta durationMs nulo, NaN, Inf e negativo", () => {
    expect(isValidDurationMs(null)).toBe(false);
    expect(isValidDurationMs(Number.NaN)).toBe(false);
    expect(isValidDurationMs(Number.POSITIVE_INFINITY)).toBe(false);
    expect(isValidDurationMs(-1)).toBe(false);
    expect(isValidDurationMs(0)).toBe(true);
    expect(isValidDurationMs(120)).toBe(true);
  });

  it("0 e 4 amostras válidas → INSUFFICIENT", () => {
    expect(computeExperienceTrend([]).trend).toBe(
      EXPERIENCE_TREND.INSUFFICIENT,
    );
    const four = computeExperienceTrend(localPoints([100, 110, 120, 130]));
    expect(four.trend).toBe(EXPERIENCE_TREND.INSUFFICIENT);
    expect(four.sampleCount).toBe(4);
    expect(four.reason).toBe("insufficient_local_samples");
  });

  it("5 amostras válidas permitem tendência", () => {
    const improving = computeExperienceTrend(
      localPoints([200, 180, 160, 140, 120]),
    );
    expect(improving.sampleCount).toBe(5);
    expect(improving.trend).toBe(EXPERIENCE_TREND.IMPROVING);

    const degrading = computeExperienceTrend(
      localPoints([100, 120, 140, 160, 200]),
    );
    expect(degrading.trend).toBe(EXPERIENCE_TREND.DEGRADING);

    const stable = computeExperienceTrend(
      localPoints([100, 101, 100, 102, 101]),
    );
    expect(stable.trend).toBe(EXPERIENCE_TREND.STABLE);
  });

  it("ignora SYNTHETIC e inválidos no cálculo LOCAL", () => {
    const rows = [
      ...localPoints([100, 110, 120, 130, 140]),
      {
        source: OBS_SOURCE.SYNTHETIC,
        observedAt: new Date(base.getTime() + 10 * 60_000),
        durationMs: 9999,
      },
      {
        source: OBS_SOURCE.LOCAL,
        observedAt: new Date(base.getTime() + 11 * 60_000),
        durationMs: null,
      },
      {
        source: OBS_SOURCE.LOCAL,
        observedAt: new Date(base.getTime() + 12 * 60_000),
        durationMs: -5,
      },
    ];
    const r = computeExperienceTrend(rows);
    expect(r.sampleCount).toBe(5);
    expect(r.trend).toBe(EXPERIENCE_TREND.DEGRADING);
  });

  it("respeita teto de pontos (12)", () => {
    const many = localPoints(
      Array.from({ length: 20 }, (_, i) => 100 + i),
    );
    const r = computeExperienceTrend(many);
    expect(r.points.length).toBe(METRICS_LATENCY_POINTS_CAP);
    expect(r.sampleCount).toBe(METRICS_LATENCY_POINTS_CAP);
  });
});
