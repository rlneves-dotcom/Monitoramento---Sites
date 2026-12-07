import { beforeAll, beforeEach, describe, expect, it } from "vitest";
import { CLASSIFICATION } from "@/lib/health";
import {
  MICROCOPY_SITE_FRESHNESS_FILTER,
  MICROCOPY_SITE_LIST_SORT,
  SITE_FRESHNESS_FILTER,
  SITE_HEALTH_FILTER,
  SITE_LIST_SORT,
  countSitesByHealthBucket,
  filterSitesByFreshness,
  filterSitesByHealth,
  filterSitesByName,
  formatVisibleSitesCount,
  isUnclassifiedHealthCode,
  normalizeSiteNameForSearch,
  SITE_NAME_SEARCH_SESSION_MAX_LENGTH,
  normalizeSiteNameSearchForSession,
  parseStoredSiteFreshnessFilter,
  parseStoredSiteHealthFilter,
  parseStoredSiteListSort,
  readSiteFreshnessFilterFromSession,
  readSiteHealthFilterFromSession,
  readSiteListSortFromSession,
  readSiteNameSearchFromSession,
  siteFreshnessFilterLabel,
  siteFreshnessFilterSessionKey,
  siteHealthBucket,
  siteHealthFilterSessionKey,
  siteListSortLabel,
  siteListSortSessionKey,
  siteNameSearchSessionKey,
  sortSitesByHealthFailureFirst,
  sortSitesByNameAsc,
  writeSiteFreshnessFilterToSession,
  writeSiteHealthFilterToSession,
  writeSiteListSortToSession,
  writeSiteNameSearchToSession,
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
    { siteId: "a", name: "Alpha", classificationCode: CLASSIFICATION.HEALTHY },
    {
      siteId: "b",
      name: "Beta",
      classificationCode: CLASSIFICATION.RECOVERED,
    },
    {
      siteId: "c",
      name: "Charlie",
      classificationCode: CLASSIFICATION.CONFIRMED_FAILURE,
    },
    {
      siteId: "d",
      name: "Delta",
      classificationCode: CLASSIFICATION.INCONCLUSIVE,
    },
    {
      siteId: "e",
      name: "Echo",
      classificationCode: CLASSIFICATION.SUSPECT_PENDING,
    },
    { siteId: "f", name: "Foxtrot", classificationCode: null },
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
    const one = [
      { siteId: "z", classificationCode: CLASSIFICATION.CONFIRMED_FAILURE },
    ];
    expect(sortSitesByHealthFailureFirst(one)).toEqual(one);
    expect(sortSitesByHealthFailureFirst([])).toEqual([]);
  });

  it("filtro S055 herda ordem da lista base já ordenada", () => {
    const sorted = sortSitesByHealthFailureFirst([
      {
        siteId: "a",
        name: "Alpha",
        classificationCode: CLASSIFICATION.HEALTHY,
      },
      {
        siteId: "b",
        name: "Bravo",
        classificationCode: CLASSIFICATION.CONFIRMED_FAILURE,
      },
      {
        siteId: "c",
        name: "Charlie",
        classificationCode: CLASSIFICATION.SUSPECT_PENDING,
      },
      {
        siteId: "d",
        name: "Delta",
        classificationCode: CLASSIFICATION.CONFIRMED_FAILURE,
      },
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

describe("filterSitesByFreshness", () => {
  const entries = [
    {
      siteId: "a",
      name: "Alpha",
      classificationCode: CLASSIFICATION.HEALTHY,
      freshnessKind: "RECENT" as const,
    },
    {
      siteId: "b",
      name: "Beta",
      classificationCode: CLASSIFICATION.CONFIRMED_FAILURE,
      freshnessKind: "STALE" as const,
    },
    {
      siteId: "c",
      name: "Charlie",
      classificationCode: null,
      freshnessKind: "MISSING" as const,
    },
    {
      siteId: "d",
      name: "Delta",
      classificationCode: CLASSIFICATION.SUSPECT_PENDING,
      freshnessKind: "RECENT" as const,
    },
  ];

  it("Todos preserva ordem", () => {
    expect(
      filterSitesByFreshness(entries, SITE_FRESHNESS_FILTER.ALL),
    ).toEqual(entries);
  });

  it("filtra RECENT / STALE / MISSING", () => {
    expect(
      filterSitesByFreshness(entries, SITE_FRESHNESS_FILTER.RECENT).map(
        (e) => e.siteId,
      ),
    ).toEqual(["a", "d"]);
    expect(
      filterSitesByFreshness(entries, SITE_FRESHNESS_FILTER.STALE).map(
        (e) => e.siteId,
      ),
    ).toEqual(["b"]);
    expect(
      filterSitesByFreshness(entries, SITE_FRESHNESS_FILTER.MISSING).map(
        (e) => e.siteId,
      ),
    ).toEqual(["c"]);
  });

  it("AND com saúde e busca; labels S059", () => {
    const byHealth = filterSitesByHealth(entries, SITE_HEALTH_FILTER.HEALTHY);
    const byFresh = filterSitesByFreshness(
      byHealth,
      SITE_FRESHNESS_FILTER.RECENT,
    );
    expect(byFresh.map((e) => e.siteId)).toEqual(["a"]);
    expect(filterSitesByName(byFresh, "alp").map((e) => e.siteId)).toEqual([
      "a",
    ]);
    expect(siteFreshnessFilterLabel(SITE_FRESHNESS_FILTER.RECENT)).toBe(
      MICROCOPY_SITE_FRESHNESS_FILTER.recent,
    );
    expect(MICROCOPY_SITE_FRESHNESS_FILTER.empty).toMatch(/nenhum site/i);
  });
});

describe("filterSitesByName", () => {
  const entries = [
    {
      siteId: "1",
      name: "Café Loja",
      classificationCode: CLASSIFICATION.HEALTHY,
    },
    {
      siteId: "2",
      name: "Loja Centro",
      classificationCode: CLASSIFICATION.CONFIRMED_FAILURE,
    },
    {
      siteId: "3",
      name: "Portal",
      classificationCode: CLASSIFICATION.SUSPECT_PENDING,
    },
  ];

  it("normaliza caixa e acentos (NFD)", () => {
    expect(normalizeSiteNameForSearch("Café")).toBe("cafe");
    expect(normalizeSiteNameForSearch("CAFE")).toBe("cafe");
    expect(filterSitesByName(entries, " cafe ").map((e) => e.siteId)).toEqual([
      "1",
    ]);
    expect(filterSitesByName(entries, "LOJA").map((e) => e.siteId)).toEqual([
      "1",
      "2",
    ]);
  });

  it("consulta vazia restaura lista; não busca URL", () => {
    expect(filterSitesByName(entries, "   ")).toEqual(entries);
    expect(filterSitesByName(entries, "https")).toEqual([]);
  });

  it("AND com S055 preserva ordem S056", () => {
    const sorted = sortSitesByHealthFailureFirst(entries);
    const byHealth = filterSitesByHealth(sorted, SITE_HEALTH_FILTER.ALL);
    expect(filterSitesByName(byHealth, "loja").map((e) => e.siteId)).toEqual([
      "2",
      "1",
    ]);
    const failures = filterSitesByHealth(sorted, SITE_HEALTH_FILTER.FAILURE);
    expect(filterSitesByName(failures, "loja").map((e) => e.siteId)).toEqual([
      "2",
    ]);
    expect(filterSitesByName(failures, "portal")).toEqual([]);
  });
});

describe("formatVisibleSitesCount", () => {
  it("singular, plural e zero", () => {
    expect(formatVisibleSitesCount(1)).toBe("1 site visível");
    expect(formatVisibleSitesCount(0)).toBe("0 sites visíveis");
    expect(formatVisibleSitesCount(3)).toBe("3 sites visíveis");
  });
});

describe("isUnclassifiedHealthCode", () => {
  it("só null/undefined; códigos (mesmo desconhecidos) não", () => {
    expect(isUnclassifiedHealthCode(null)).toBe(true);
    expect(isUnclassifiedHealthCode(undefined)).toBe(true);
    expect(isUnclassifiedHealthCode(CLASSIFICATION.HEALTHY)).toBe(false);
    expect(isUnclassifiedHealthCode("WEIRD")).toBe(false);
  });
});

describe("countSitesByHealthBucket", () => {
  it("conta buckets S055 + Sem classificação; soma = total", () => {
    const entries = [
      { classificationCode: CLASSIFICATION.HEALTHY },
      { classificationCode: CLASSIFICATION.RECOVERED },
      { classificationCode: CLASSIFICATION.CONFIRMED_FAILURE },
      { classificationCode: CLASSIFICATION.INCONCLUSIVE },
      { classificationCode: CLASSIFICATION.SUSPECT_PENDING },
      { classificationCode: null },
      { classificationCode: "WEIRD" },
    ];
    const counts = countSitesByHealthBucket(entries);
    expect(counts).toEqual({
      healthy: 2,
      failure: 1,
      inconclusive: 1,
      suspect: 1,
      unclassified: 2,
      total: 7,
    });
    expect(
      counts.healthy +
        counts.failure +
        counts.inconclusive +
        counts.suspect +
        counts.unclassified,
    ).toBe(counts.total);
  });

  it("lista vazia → todos zero", () => {
    expect(countSitesByHealthBucket([])).toEqual({
      healthy: 0,
      failure: 0,
      inconclusive: 0,
      suspect: 0,
      unclassified: 0,
      total: 0,
    });
  });
});

describe("SPRINT-069 sessionStorage filtro saúde", () => {
  const store = new Map<string, string>();
  const fakeStorage = {
    getItem: (k: string) => (store.has(k) ? store.get(k)! : null),
    setItem: (k: string, v: string) => {
      store.set(k, v);
    },
    removeItem: (k: string) => {
      store.delete(k);
    },
  };

  beforeAll(() => {
    Object.defineProperty(globalThis, "sessionStorage", {
      configurable: true,
      value: fakeStorage,
    });
  });

  beforeEach(() => {
    store.clear();
  });

  it("chave por orgId; parse válido/inválido", () => {
    expect(siteHealthFilterSessionKey("org-a")).toBe(
      "sites.healthFilter:org-a",
    );
    expect(parseStoredSiteHealthFilter("FAILURE")).toBe(
      SITE_HEALTH_FILTER.FAILURE,
    );
    expect(parseStoredSiteHealthFilter("NOPE")).toBeNull();
    expect(parseStoredSiteHealthFilter(null)).toBeNull();
  });

  it("grava, lê, ALL remove; org vazia → ALL sem tocar storage", () => {
    expect(readSiteHealthFilterFromSession("")).toBe(SITE_HEALTH_FILTER.ALL);
    expect(store.size).toBe(0);
    writeSiteHealthFilterToSession("org-a", SITE_HEALTH_FILTER.HEALTHY);
    expect(readSiteHealthFilterFromSession("org-a")).toBe(
      SITE_HEALTH_FILTER.HEALTHY,
    );
    writeSiteHealthFilterToSession("org-b", SITE_HEALTH_FILTER.FAILURE);
    expect(readSiteHealthFilterFromSession("org-a")).toBe(
      SITE_HEALTH_FILTER.HEALTHY,
    );
    writeSiteHealthFilterToSession("org-a", SITE_HEALTH_FILTER.ALL);
    expect(store.has(siteHealthFilterSessionKey("org-a"))).toBe(false);
    expect(readSiteHealthFilterFromSession("org-a")).toBe(
      SITE_HEALTH_FILTER.ALL,
    );
  });

  it("valor inválido → ALL", () => {
    store.set(siteHealthFilterSessionKey("org-x"), "WEIRD");
    expect(readSiteHealthFilterFromSession("org-x")).toBe(
      SITE_HEALTH_FILTER.ALL,
    );
  });
});

describe("SPRINT-071 sessionStorage filtro atualidade", () => {
  const store = new Map<string, string>();
  const fakeStorage = {
    getItem: (k: string) => (store.has(k) ? store.get(k)! : null),
    setItem: (k: string, v: string) => {
      store.set(k, v);
    },
    removeItem: (k: string) => {
      store.delete(k);
    },
  };

  beforeAll(() => {
    Object.defineProperty(globalThis, "sessionStorage", {
      configurable: true,
      value: fakeStorage,
    });
  });

  beforeEach(() => {
    store.clear();
  });

  it("chave por orgId; parse válido/inválido", () => {
    expect(siteFreshnessFilterSessionKey("org-a")).toBe(
      "sites.freshnessFilter:org-a",
    );
    expect(parseStoredSiteFreshnessFilter("STALE")).toBe(
      SITE_FRESHNESS_FILTER.STALE,
    );
    expect(parseStoredSiteFreshnessFilter("NOPE")).toBeNull();
  });

  it("grava, lê, ALL remove; isolamento por org", () => {
    writeSiteFreshnessFilterToSession("org-a", SITE_FRESHNESS_FILTER.RECENT);
    expect(readSiteFreshnessFilterFromSession("org-a")).toBe(
      SITE_FRESHNESS_FILTER.RECENT,
    );
    writeSiteFreshnessFilterToSession("org-b", SITE_FRESHNESS_FILTER.MISSING);
    expect(readSiteFreshnessFilterFromSession("org-a")).toBe(
      SITE_FRESHNESS_FILTER.RECENT,
    );
    writeSiteFreshnessFilterToSession("org-a", SITE_FRESHNESS_FILTER.ALL);
    expect(store.has(siteFreshnessFilterSessionKey("org-a"))).toBe(false);
    expect(readSiteFreshnessFilterFromSession("org-a")).toBe(
      SITE_FRESHNESS_FILTER.ALL,
    );
  });

  it("valor inválido → ALL; org vazia sem tocar storage", () => {
    expect(readSiteFreshnessFilterFromSession("")).toBe(
      SITE_FRESHNESS_FILTER.ALL,
    );
    store.set(siteFreshnessFilterSessionKey("org-x"), "WEIRD");
    expect(readSiteFreshnessFilterFromSession("org-x")).toBe(
      SITE_FRESHNESS_FILTER.ALL,
    );
  });
});

describe("SPRINT-073 sessionStorage modo de ordenação", () => {
  const store = new Map<string, string>();
  const fakeStorage = {
    getItem: (k: string) => (store.has(k) ? store.get(k)! : null),
    setItem: (k: string, v: string) => {
      store.set(k, v);
    },
    removeItem: (k: string) => {
      store.delete(k);
    },
  };

  beforeAll(() => {
    Object.defineProperty(globalThis, "sessionStorage", {
      configurable: true,
      value: fakeStorage,
    });
  });

  beforeEach(() => {
    store.clear();
  });

  it("chave por orgId; parse válido/inválido", () => {
    expect(siteListSortSessionKey("org-a")).toBe("sites.listSort:org-a");
    expect(parseStoredSiteListSort("NAME")).toBe(SITE_LIST_SORT.NAME);
    expect(parseStoredSiteListSort("HEALTH")).toBe(SITE_LIST_SORT.HEALTH);
    expect(parseStoredSiteListSort("NOPE")).toBeNull();
    expect(parseStoredSiteListSort(null)).toBeNull();
  });

  it("grava NAME, HEALTH remove; isolamento por org", () => {
    expect(readSiteListSortFromSession("")).toBe(SITE_LIST_SORT.HEALTH);
    expect(store.size).toBe(0);
    writeSiteListSortToSession("org-a", SITE_LIST_SORT.NAME);
    expect(readSiteListSortFromSession("org-a")).toBe(SITE_LIST_SORT.NAME);
    writeSiteListSortToSession("org-b", SITE_LIST_SORT.NAME);
    expect(readSiteListSortFromSession("org-a")).toBe(SITE_LIST_SORT.NAME);
    writeSiteListSortToSession("org-a", SITE_LIST_SORT.HEALTH);
    expect(store.has(siteListSortSessionKey("org-a"))).toBe(false);
    expect(readSiteListSortFromSession("org-a")).toBe(SITE_LIST_SORT.HEALTH);
  });

  it("valor inválido → HEALTH", () => {
    store.set(siteListSortSessionKey("org-x"), "WEIRD");
    expect(readSiteListSortFromSession("org-x")).toBe(SITE_LIST_SORT.HEALTH);
  });
});

describe("SPRINT-072 sessionStorage busca por nome", () => {
  const store = new Map<string, string>();
  const fakeStorage = {
    getItem: (k: string) => (store.has(k) ? store.get(k)! : null),
    setItem: (k: string, v: string) => {
      store.set(k, v);
    },
    removeItem: (k: string) => {
      store.delete(k);
    },
  };

  beforeAll(() => {
    Object.defineProperty(globalThis, "sessionStorage", {
      configurable: true,
      value: fakeStorage,
    });
  });

  beforeEach(() => {
    store.clear();
  });

  it("chave por orgId; normaliza vazio/trim e limite 200", () => {
    expect(siteNameSearchSessionKey("org-a")).toBe("sites.nameSearch:org-a");
    expect(SITE_NAME_SEARCH_SESSION_MAX_LENGTH).toBe(200);
    expect(normalizeSiteNameSearchForSession("  ")).toBe("");
    expect(normalizeSiteNameSearchForSession(null)).toBe("");
    expect(normalizeSiteNameSearchForSession("café")).toBe("café");
    expect(normalizeSiteNameSearchForSession("a".repeat(250)).length).toBe(200);
  });

  it("grava, lê, trim vazio remove; isolamento por org", () => {
    expect(readSiteNameSearchFromSession("")).toBe("");
    expect(store.size).toBe(0);
    writeSiteNameSearchToSession("org-a", "Loja");
    expect(readSiteNameSearchFromSession("org-a")).toBe("Loja");
    writeSiteNameSearchToSession("org-b", "Portal");
    expect(readSiteNameSearchFromSession("org-a")).toBe("Loja");
    writeSiteNameSearchToSession("org-a", "   ");
    expect(store.has(siteNameSearchSessionKey("org-a"))).toBe(false);
    expect(readSiteNameSearchFromSession("org-a")).toBe("");
  });

  it("restaura truncado; espaços internos preservados se houver conteúdo", () => {
    writeSiteNameSearchToSession("org-a", "  café  ");
    expect(readSiteNameSearchFromSession("org-a")).toBe("  café  ");
    store.set(siteNameSearchSessionKey("org-x"), "x".repeat(250));
    expect(readSiteNameSearchFromSession("org-x").length).toBe(200);
  });
});

describe("SPRINT-068 sortSitesByNameAsc", () => {
  it("microcopy Ordenar por", () => {
    expect(MICROCOPY_SITE_LIST_SORT.legend).toBe("Ordenar por");
    expect(siteListSortLabel(SITE_LIST_SORT.HEALTH)).toBe("Saúde");
    expect(siteListSortLabel(SITE_LIST_SORT.NAME)).toBe("Nome");
  });

  it("A→Z com localeCompare pt-BR; empate usa ordem de saúde", () => {
    const healthOrder = ["fail", "zeta", "alpha", "same-b", "same-a"];
    const visible = [
      { siteId: "zeta", name: "Zeta" },
      { siteId: "same-b", name: "Ágata" },
      { siteId: "alpha", name: "Alpha" },
      { siteId: "same-a", name: "Ágata" },
    ];
    expect(sortSitesByNameAsc(visible, healthOrder).map((e) => e.siteId)).toEqual([
      "same-b",
      "same-a",
      "alpha",
      "zeta",
    ]);
  });

  it("lista vazia ou unitária", () => {
    expect(sortSitesByNameAsc([], [])).toEqual([]);
    const one = [{ siteId: "a", name: "Só" }];
    expect(sortSitesByNameAsc(one, ["a"])).toEqual(one);
  });
});
