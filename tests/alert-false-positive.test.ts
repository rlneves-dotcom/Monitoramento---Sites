import { describe, expect, it } from "vitest";
import { ALERT_FP_SEAL_CLASS } from "@/components/AlertFalsePositiveSeal";
import { MICROCOPY_ALERTS, isAlertFalsePositive } from "@/lib/alerts";

describe("isAlertFalsePositive", () => {
  it("false quando null", () => {
    expect(isAlertFalsePositive({ falsePositiveAt: null })).toBe(false);
  });

  it("true quando há timestamp", () => {
    expect(
      isAlertFalsePositive({
        falsePositiveAt: new Date("2026-12-06T18:00:00.000Z"),
      }),
    ).toBe(true);
  });
});

describe("SPRINT-054 selo FP", () => {
  it("classe dedicada e texto visível", () => {
    expect(ALERT_FP_SEAL_CLASS).toBe("alert-fp");
    expect(MICROCOPY_ALERTS.falsePositiveLabel).toBe("Falso positivo");
  });
});
