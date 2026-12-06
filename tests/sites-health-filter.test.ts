import { describe, expect, it } from "vitest";
import { CLASSIFICATION } from "@/lib/health";
import {
  SITE_HEALTH_FILTER,
  filterSitesByHealth,
  siteHealthBucket,
  sortSitesByHealthFailureFirst,
} from "@/lib/sites-health-filter";

describe("siteHealthBucket", () => {
  it("mapeia códigos reconhecidos", () => {
    expect(siteHealthBucket(CLASSIFICATION.HEALTHY)).toBe(
      SITE_HEALTH_FILTER.HEALTHY,
    );
    expect(siteHealthBucket(CLASSIFICATION.RECOVERED)).toBe(
      SITE_HEALTH_FILTER.HEALTHY,
    );
    expect(siteHealthBucket(CLASSIFICATION.CONFIRMED_FAILURE)).toBe(
      SITE_HEALTH_FILTER.FAILURE,
    );
    expect(siteHealthBucket(CLASSIFICATION.INCONCLUSIVE)).toBe(
      SITE_HEALTH_FILTER.INCONCLUSIVE,
    );
    expect(siteHealthBucket(CLASSIFICATION.SUSPECT_PENDING)).toBe(
      SITE_HEALTH_FILTER.SUSPECT,
    );
  });

  it("ausente ou desconhecido → null", () => {
    expect(siteHealthBucket(null)).toBeNull();
    expect(siteHealthBucket(undefined)).toBeNull();
    expect(siteHealthBucket("WEIRD")).toBeNull();
  });
});

describe("filterSitesByHealth", () => {
  const entries = [
    { siteId: "a", classificationCode: CLASSIFICATION.HEALTHY },
    { siteId: "b", classificationCode: CLASSIFICATION.RECOVERED },
    { siteId: "c", classificationCode: CLASSIFICATION.CONFIRMED_FAILURE },
    { siteId: "d", classificationCode: CLASSIFICATION.INCONCLUSIVE },
    { siteId: "e", classificationCode: CLASSIFICATION.SUSPECT_PENDING },
    { siteId: "f", classificationCode: null },
  ];

  it("Todos preserva ordem e inclui sem classificação", () => {
    expect(filterSitesByHealth(entries, SITE_HEALTH_FILTER.ALL)).toEqual(
      entries,
    );
  });

  it("Saudável inclui HEALTHY e RECOVERED", () => {
    expect(
      filterSitesByHealth(entries, SITE_HEALTH_FILTER.HEALTHY).map(
        (e) => e.siteId,
      ),
    ).toEqual(["a", "b"]);
  });

  it("Falha / Inconclusivo / Suspeito", () => {
    expect(
      filterSitesByHealth(entries, SITE_HEALTH_FILTER.FAILURE).map(
        (e) => e.siteId,
      ),
    ).toEqual(["c"]);
    expect(
      filterSitesByHealth(entries, SITE_HEALTH_FILTER.INCONCLUSIVE).map(
        (e) => e.siteId,
      ),
    ).toEqual(["d"]);
    expect(
      filterSitesByHealth(entries, SITE_HEALTH_FILTER.SUSPECT).map(
        (e) => e.siteId,
      ),
    ).toEqual(["e"]);
  });

  it("filtros específicos omitem sem classificação", () => {
    expect(
      filterSitesByHealth(entries, SITE_HEALTH_FILTER.HEALTHY).some(
        (e) => e.siteId === "f",
      ),
    ).toBe(false);
  });
});

describe("sortSitesByHealthFailureFirst", () => {
  it("falhas confirmadas primeiro; estabilidade nos dois grupos", () => {
    const mixed = [
      { siteId: "a", classificationCode: CLASSIFICATION.HEALTHY },
      { siteId: "b", classificationCode: CLASSIFICATION.CONFIRMED_FAILURE },
      { siteId: "c", classificationCode: CLASSIFICATION.SUSPECT_PENDING },
      { siteId: "d", classificationCode: CLASSIFICATION.CONFIRMED_FAILURE },
      { siteId: "e", classificationCode: CLASSIFICATION.INCONCLUSIVE },
      { siteId: "f", classificationCode: null },
    ];
    expect(sortSitesByHealthFailureFirst(mixed).map((e) => e.siteId)).toEqual([
      "b",
      "d",
      "a",
      "c",
      "e",
      "f",
    ]);
  });

  it("lista sem falhas ou unitária preserva ordem", () => {
    const none = [
      { siteId: "x", classificationCode: CLASSIFICATION.HEALTHY },
      { siteId: "y", classificationCode: CLASSIFICATION.SUSPECT_PENDING },
    ];
    expect(sortSitesByHealthFailureFirst(none)).toEqual(none);
    const one = [{ siteId: "z", classificationCode: CLASSIFICATION.CONFIRMED_FAILURE }];
    expect(sortSitesByHealthFailureFirst(one)).toEqual(one);
    expect(sortSitesByHealthFailureFirst([])).toEqual([]);
  });

  it("filtro S055 herda ordem da lista base já ordenada", () => {
    const sorted = sortSitesByHealthFailureFirst([
      { siteId: "a", classificationCode: CLASSIFICATION.HEALTHY },
      { siteId: "b", classificationCode: CLASSIFICATION.CONFIRMED_FAILURE },
      { siteId: "c", classificationCode: CLASSIFICATION.SUSPECT_PENDING },
      { siteId: "d", classificationCode: CLASSIFICATION.CONFIRMED_FAILURE },
    ]);
    expect(
      filterSitesByHealth(sorted, SITE_HEALTH_FILTER.ALL).map((e) => e.siteId),
    ).toEqual(["b", "d", "a", "c"]);
    expect(
      filterSitesByHealth(sorted, SITE_HEALTH_FILTER.FAILURE).map(
        (e) => e.siteId,
      ),
    ).toEqual(["b", "d"]);
    expect(
      filterSitesByHealth(sorted, SITE_HEALTH_FILTER.SUSPECT).map(
        (e) => e.siteId,
      ),
    ).toEqual(["c"]);
  });
});
