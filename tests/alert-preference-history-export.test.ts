import { describe, expect, it } from "vitest";
import {
  PREF_HISTORY_CSV_HEADER,
  alertPreferenceHistoryCsvFilename,
  buildAlertPreferenceHistoryCsv,
} from "@/lib/alert-preference-history-export";

describe("buildAlertPreferenceHistoryCsv", () => {
  it("vazio retorna só cabeçalho", () => {
    const csv = buildAlertPreferenceHistoryCsv([]);
    expect(csv).toBe(`${PREF_HISTORY_CSV_HEADER}\n`);
  });

  it("ordem das colunas e siteId vazio", () => {
    const csv = buildAlertPreferenceHistoryCsv([
      {
        createdAt: new Date("2026-12-06T18:00:00.000Z"),
        preferenceKey: "notifyConfirmed",
        previousValue: true,
        newValue: false,
        siteId: null,
      },
      {
        createdAt: new Date("2026-12-06T17:00:00.000Z"),
        preferenceKey: "siteMuted",
        previousValue: false,
        newValue: true,
        siteId: "site-abc",
      },
    ]);
    const lines = csv.trimEnd().split("\n");
    expect(lines[0]).toBe(PREF_HISTORY_CSV_HEADER);
    expect(lines[1]).toBe(
      "2026-12-06T18:00:00.000Z,notifyConfirmed,true,false,",
    );
    expect(lines[2]).toBe(
      "2026-12-06T17:00:00.000Z,siteMuted,false,true,site-abc",
    );
  });

  it("neutraliza fórmulas no preferenceKey e siteId", () => {
    const csv = buildAlertPreferenceHistoryCsv([
      {
        createdAt: new Date("2026-12-06T12:00:00.000Z"),
        preferenceKey: "=CMD()",
        previousValue: false,
        newValue: true,
        siteId: "+evil",
      },
    ]);
    expect(csv).toContain("'=CMD()");
    expect(csv).toContain("'+evil");
  });

  it("filename usa 8 chars da org", () => {
    expect(alertPreferenceHistoryCsvFilename("abcdefghijklmnop")).toBe(
      "preferencias-avisos-abcdefgh.csv",
    );
  });
});
