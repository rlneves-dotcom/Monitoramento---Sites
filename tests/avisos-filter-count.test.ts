import { describe, expect, it } from "vitest";
import {
  MICROCOPY_AVISOS_FILTER_COUNT,
  formatAvisosFilterCount,
} from "@/lib/alerts";

describe("SPRINT-079 formatAvisosFilterCount", () => {
  it("zero, singular e plural nos filtros atuais", () => {
    expect(formatAvisosFilterCount(0)).toBe(MICROCOPY_AVISOS_FILTER_COUNT.zero);
    expect(formatAvisosFilterCount(1)).toBe(
      MICROCOPY_AVISOS_FILTER_COUNT.singular,
    );
    expect(formatAvisosFilterCount(2)).toBe("2 avisos nos filtros atuais");
    expect(formatAvisosFilterCount(12)).toBe("12 avisos nos filtros atuais");
    expect(formatAvisosFilterCount(-3)).toBe(MICROCOPY_AVISOS_FILTER_COUNT.zero);
    expect(formatAvisosFilterCount(1.9)).toBe(
      MICROCOPY_AVISOS_FILTER_COUNT.singular,
    );
  });
});
