import { describe, expect, it } from "vitest";
import {
  DOCUMENTED_PREMISES,
  buildLoadMetrics,
  compareToDocumentedPremises,
  lacunasFromComparisons,
  percentile,
  summarizeCapacityReport,
  summarizeLatencies,
} from "@/lib/local-capacity-cost";

describe("SPRINT-086 capacidade e custo local", () => {
  it("premissas documentadas batem com docs 02/06", () => {
    expect(DOCUMENTED_PREMISES.cx23Vcpu.value).toBe(2);
    expect(DOCUMENTED_PREMISES.cx23RamGb.value).toBe(4);
    expect(DOCUMENTED_PREMISES.theoreticalChecksPerSec_100payers_base.value).toBe(
      1.65,
    );
    expect(DOCUMENTED_PREMISES.investigationCostBrlHypothesis.value).toBe(2);
    expect(DOCUMENTED_PREMISES.mvpFixedBudgetBrl.value).toBe(105);
  });

  it("percentis e métricas de carga", () => {
    expect(percentile([1, 2, 3, 4, 5], 50)).toBe(3);
    const lat = summarizeLatencies([10, 20, 30, 40, 100]);
    expect(lat.min).toBe(10);
    expect(lat.max).toBe(100);
    const m = buildLoadMetrics({
      durationMs: 1000,
      latenciesMs: [5, 5, 5, 5],
      cpuUserUs: 2000,
      cpuSystemUs: 1000,
      memory: {
        rss: 50 * 1024 * 1024,
        heapTotal: 40 * 1024 * 1024,
        heapUsed: 20 * 1024 * 1024,
        external: 0,
        arrayBuffers: 0,
      },
      iterations: 4,
    });
    expect(m.operations).toBe(4);
    expect(m.throughputOpsPerSec).toBe(4);
    expect(m.conditions.networkExternal).toBe(false);
    expect(m.conditions.spend).toBe(false);
  });

  it("comparação marca cloud como não verificável e gera lacunas", () => {
    const m = buildLoadMetrics({
      durationMs: 500,
      latenciesMs: Array.from({ length: 50 }, () => 2),
      cpuUserUs: 1000,
      cpuSystemUs: 500,
      memory: {
        rss: 80 * 1024 * 1024,
        heapTotal: 60 * 1024 * 1024,
        heapUsed: 30 * 1024 * 1024,
        external: 0,
        arrayBuffers: 0,
      },
      iterations: 50,
    });
    const comparisons = compareToDocumentedPremises(m);
    expect(
      comparisons.some(
        (c) =>
          c.premiseId === "investigationCostBrlHypothesis" &&
          c.status === "not_verifiable_local",
      ),
    ).toBe(true);
    const lacunas = lacunasFromComparisons(comparisons);
    expect(lacunas.length).toBeGreaterThan(0);
    expect(lacunas.some((l) => l.id.includes("cloudflare"))).toBe(true);
    expect(
      summarizeCapacityReport({
        throughputOpsPerSec: m.throughputOpsPerSec,
        comparisons,
        lacunaCount: lacunas.length,
      }),
    ).toContain("lacunas=");
  });
});
