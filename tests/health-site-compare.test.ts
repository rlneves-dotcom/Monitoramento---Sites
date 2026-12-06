import { describe, expect, it } from "vitest";
import {
  COMPARE_MAX_SITES,
  MICROCOPY_COMPARE,
  canAddAnotherSelection,
  canShowCompareShortcut,
  filterComparableSitesByName,
  listComparableSiteOptions,
  resolveCompareSelection,
} from "@/lib/health-site-compare";

describe("SPRINT-045 health site compare", () => {
  const sites = [
    { id: "b", name: "Beta", active: true },
    { id: "a", name: "Alpha", active: true },
    { id: "z", name: "Zeta", active: false },
    { id: "a2", name: "Alpha", active: true },
  ];

  it("lista só ativos ordenados por nome e id", () => {
    const opts = listComparableSiteOptions(sites);
    expect(opts.map((o) => o.id)).toEqual(["a", "a2", "b"]);
    expect(opts.every((o) => o.id !== "z")).toBe(true);
  });

  it("filtra por nome e resolve seleção com limite 4", () => {
    const opts = listComparableSiteOptions(sites);
    expect(filterComparableSitesByName(opts, "alp").map((o) => o.id)).toEqual([
      "a",
      "a2",
    ]);
    const many = [
      ...opts,
      { id: "c", name: "Charlie" },
      { id: "d", name: "Delta" },
      { id: "e", name: "Echo" },
    ];
    const sel = resolveCompareSelection(
      ["e", "ghost", "a", "b", "c", "d"],
      many,
    );
    expect(sel.map((o) => o.id)).toEqual(["e", "a", "b", "c"]);
    expect(sel).toHaveLength(COMPARE_MAX_SITES);
    expect(canAddAnotherSelection(3)).toBe(true);
    expect(canAddAnotherSelection(4)).toBe(false);
  });

  it("microcopy de empty e indisponível", () => {
    expect(MICROCOPY_COMPARE.emptyTooFew).toMatch(/dois sites ativos/i);
    expect(MICROCOPY_COMPARE.unavailable).toMatch(/indisponível/i);
    expect(MICROCOPY_COMPARE.missing).toMatch(/ausente/i);
  });

  it("atalho do cabeçalho: openLink e ≥2 ativos", () => {
    expect(MICROCOPY_COMPARE.openLink).toMatch(/comparar/i);
    expect(MICROCOPY_COMPARE.headerNeedTwo).toMatch(/dois sites ativos/i);
    expect(canShowCompareShortcut(sites)).toBe(true);
    expect(
      canShowCompareShortcut([{ id: "a", name: "Alpha", active: true }]),
    ).toBe(false);
    expect(
      canShowCompareShortcut([
        { id: "a", name: "Alpha", active: true },
        { id: "z", name: "Zeta", active: false },
      ]),
    ).toBe(false);
  });
});
