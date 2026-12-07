import { describe, expect, it } from "vitest";
import {
  MICROCOPY_USAGE,
  USAGE_HISTORY_MONTH_COUNT,
  civilMonthWindowAmericaSaoPaulo,
  civilMonthWindowFromYearMonth,
  isUsageMonthCoveredBySource,
  listCivilMonthWindowsEndingAt,
  saoPauloMidnightUtc,
  shiftCivilYearMonth,
} from "@/lib/usage";

describe("usage month window America/Sao_Paulo", () => {
  it("limites do mês civil: [primeiro dia 00:00, próximo mês 00:00)", () => {
    // 2026-12-06 15:00 UTC ≈ 12:00 SP
    const now = new Date("2026-12-06T15:00:00.000Z");
    const w = civilMonthWindowAmericaSaoPaulo(now);
    expect(w.year).toBe(2026);
    expect(w.month).toBe(12);
    expect(w.startUtc.toISOString()).toBe(
      saoPauloMidnightUtc(2026, 12, 1).toISOString(),
    );
    expect(w.endUtc.toISOString()).toBe(
      saoPauloMidnightUtc(2027, 1, 1).toISOString(),
    );
    expect(w.startUtc.getTime()).toBeLessThan(now.getTime());
    expect(w.endUtc.getTime()).toBeGreaterThan(now.getTime());
  });

  it("virada: instante no novo mês SP muda a janela (lazy, sem job)", () => {
    // 2027-01-01 02:00 UTC ainda pode ser 2026-12-31 23:00 SP
    const lateDec = new Date("2027-01-01T02:00:00.000Z");
    const wDec = civilMonthWindowAmericaSaoPaulo(lateDec);
    // 2027-01-01 03:00 UTC = meia-noite SP 1/jan
    const earlyJan = new Date("2027-01-01T03:30:00.000Z");
    const wJan = civilMonthWindowAmericaSaoPaulo(earlyJan);
    expect(wDec.month).toBe(12);
    expect(wDec.year).toBe(2026);
    expect(wJan.month).toBe(1);
    expect(wJan.year).toBe(2027);
    expect(wJan.startUtc.getTime()).toBe(wDec.endUtc.getTime());
  });

  it("microcopy: medição local sem cobrança/excedente automático", () => {
    expect(MICROCOPY_USAGE.hint).toMatch(/Medição local/i);
    expect(MICROCOPY_USAGE.hint).toMatch(/não gera cobrança/i);
    expect(MICROCOPY_USAGE.atInvestigationLimit).toMatch(
      /Novas investigações seguem permitidas/i,
    );
    expect(MICROCOPY_USAGE.ownerOnly).toMatch(/Somente o owner/i);
    expect(MICROCOPY_USAGE.historyHint).toMatch(/sem faturas/i);
    expect(MICROCOPY_USAGE.historyUnavailable).toBe("Histórico indisponível");
  });
});

describe("usage history windows SPRINT-034", () => {
  it("lista corrente + 6 anteriores (mais recente primeiro)", () => {
    const now = new Date("2026-12-06T15:00:00.000Z");
    const months = listCivilMonthWindowsEndingAt(now);
    expect(months).toHaveLength(USAGE_HISTORY_MONTH_COUNT);
    expect(months[0]).toMatchObject({ year: 2026, month: 12 });
    expect(months[1]).toMatchObject({ year: 2026, month: 11 });
    expect(months[6]).toMatchObject({ year: 2026, month: 6 });
  });

  it("shiftCivilYearMonth cruza ano", () => {
    expect(shiftCivilYearMonth(2026, 1, -1)).toEqual({
      year: 2025,
      month: 12,
    });
  });

  it("cobertura: mês antes da criação da org é indisponível; depois é coberto", () => {
    const created = new Date("2026-10-15T12:00:00.000Z");
    const sep = civilMonthWindowFromYearMonth(2026, 9);
    const oct = civilMonthWindowFromYearMonth(2026, 10);
    const nov = civilMonthWindowFromYearMonth(2026, 11);
    expect(isUsageMonthCoveredBySource(sep, created)).toBe(false);
    expect(isUsageMonthCoveredBySource(oct, created)).toBe(true);
    expect(isUsageMonthCoveredBySource(nov, created)).toBe(true);
  });
});
