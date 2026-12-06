import { describe, expect, it } from "vitest";
import { isAlertFalsePositive } from "@/lib/alerts";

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
