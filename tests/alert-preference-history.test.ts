import { describe, expect, it } from "vitest";
import {
  ALERT_PREF_HISTORY_PAGE_SIZE,
  ALERT_PREF_KEY,
  diffAlertPreferenceChanges,
} from "@/lib/alerts";

describe("diffAlertPreferenceChanges", () => {
  it("não gera registro quando nada muda", () => {
    expect(
      diffAlertPreferenceChanges(
        { notifyConfirmed: true, notifyRecovered: false },
        { notifyConfirmed: true, notifyRecovered: false },
      ),
    ).toEqual([]);
  });

  it("gera uma linha por chave alterada", () => {
    const diffs = diffAlertPreferenceChanges(
      { notifyConfirmed: true, notifyRecovered: true },
      { notifyConfirmed: false, notifyRecovered: false },
    );
    expect(diffs).toEqual([
      {
        preferenceKey: ALERT_PREF_KEY.notifyConfirmed,
        previousValue: true,
        newValue: false,
      },
      {
        preferenceKey: ALERT_PREF_KEY.notifyRecovered,
        previousValue: true,
        newValue: false,
      },
    ]);
  });

  it("gera só a chave que mudou", () => {
    const diffs = diffAlertPreferenceChanges(
      { notifyConfirmed: true, notifyRecovered: true },
      { notifyConfirmed: true, notifyRecovered: false },
    );
    expect(diffs).toHaveLength(1);
    expect(diffs[0].preferenceKey).toBe(ALERT_PREF_KEY.notifyRecovered);
  });

  it("página padrão é 50", () => {
    expect(ALERT_PREF_HISTORY_PAGE_SIZE).toBe(50);
  });
});
