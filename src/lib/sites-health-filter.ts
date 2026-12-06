import { CLASSIFICATION } from "@/lib/health";
import {
  MICROCOPY_HEALTH_HOME,
  type HealthFreshnessKind,
} from "@/lib/health-home-summary";

export const SITE_HEALTH_FILTER = {
  ALL: "ALL",
  HEALTHY: "HEALTHY",
  FAILURE: "FAILURE",
  INCONCLUSIVE: "INCONCLUSIVE",
  SUSPECT: "SUSPECT",
} as const;

export type SiteHealthFilter =
  (typeof SITE_HEALTH_FILTER)[keyof typeof SITE_HEALTH_FILTER];

/** Bucket do filtro; null = só aparece em Todos. */
export type SiteHealthBucket =
  | typeof SITE_HEALTH_FILTER.HEALTHY
  | typeof SITE_HEALTH_FILTER.FAILURE
  | typeof SITE_HEALTH_FILTER.INCONCLUSIVE
  | typeof SITE_HEALTH_FILTER.SUSPECT;

export const MICROCOPY_SITE_HEALTH_FILTER = {
  legend: "Filtrar por estado de saúde",
  all: "Todos",
  healthy: "Saudável",
  failure: "Falha",
  inconclusive: "Inconclusivo",
  suspect: "Suspeito",
  empty: "Nenhum site neste estado de saúde.",
  backAll: "Ver todos",
  hint: "Filtro local sobre a classificação já carregada — sem nova verificação.",
} as const;

export const SITE_HEALTH_FILTER_OPTIONS: SiteHealthFilter[] = [
  SITE_HEALTH_FILTER.ALL,
  SITE_HEALTH_FILTER.HEALTHY,
  SITE_HEALTH_FILTER.FAILURE,
  SITE_HEALTH_FILTER.INCONCLUSIVE,
  SITE_HEALTH_FILTER.SUSPECT,
];

/**
 * Mapeia classificationCode → bucket do filtro.
 * Ausente/desconhecido → null (só em Todos).
 * RECOVERED → Saudável; SUSPECT_PENDING → Suspeito.
 */
export function siteHealthBucket(
  classificationCode: string | null | undefined,
): SiteHealthBucket | null {
  if (!classificationCode) return null;
  switch (classificationCode) {
    case CLASSIFICATION.HEALTHY:
    case CLASSIFICATION.RECOVERED:
      return SITE_HEALTH_FILTER.HEALTHY;
    case CLASSIFICATION.CONFIRMED_FAILURE:
      return SITE_HEALTH_FILTER.FAILURE;
    case CLASSIFICATION.INCONCLUSIVE:
      return SITE_HEALTH_FILTER.INCONCLUSIVE;
    case CLASSIFICATION.SUSPECT_PENDING:
      return SITE_HEALTH_FILTER.SUSPECT;
    default:
      return null;
  }
}

export function siteHealthFilterLabel(filter: SiteHealthFilter): string {
  switch (filter) {
    case SITE_HEALTH_FILTER.ALL:
      return MICROCOPY_SITE_HEALTH_FILTER.all;
    case SITE_HEALTH_FILTER.HEALTHY:
      return MICROCOPY_SITE_HEALTH_FILTER.healthy;
    case SITE_HEALTH_FILTER.FAILURE:
      return MICROCOPY_SITE_HEALTH_FILTER.failure;
    case SITE_HEALTH_FILTER.INCONCLUSIVE:
      return MICROCOPY_SITE_HEALTH_FILTER.inconclusive;
    case SITE_HEALTH_FILTER.SUSPECT:
      return MICROCOPY_SITE_HEALTH_FILTER.suspect;
  }
}

export const SITE_FRESHNESS_FILTER = {
  ALL: "ALL",
  RECENT: "RECENT",
  STALE: "STALE",
  MISSING: "MISSING",
} as const;

export type SiteFreshnessFilter =
  (typeof SITE_FRESHNESS_FILTER)[keyof typeof SITE_FRESHNESS_FILTER];

export const SITE_FRESHNESS_FILTER_OPTIONS: SiteFreshnessFilter[] = [
  SITE_FRESHNESS_FILTER.ALL,
  SITE_FRESHNESS_FILTER.RECENT,
  SITE_FRESHNESS_FILTER.STALE,
  SITE_FRESHNESS_FILTER.MISSING,
];

export const MICROCOPY_SITE_FRESHNESS_FILTER = {
  legend: "Atualidade",
  all: "Todos",
  recent: MICROCOPY_HEALTH_HOME.recent,
  stale: MICROCOPY_HEALTH_HOME.stale,
  missing: MICROCOPY_HEALTH_HOME.missing,
  empty: "Nenhum site corresponde aos filtros",
  backAll: "Ver todos",
  hint: "Filtro local sobre a atualidade já calculada — sem nova verificação.",
} as const;

export function siteFreshnessFilterLabel(
  filter: SiteFreshnessFilter,
): string {
  switch (filter) {
    case SITE_FRESHNESS_FILTER.ALL:
      return MICROCOPY_SITE_FRESHNESS_FILTER.all;
    case SITE_FRESHNESS_FILTER.RECENT:
      return MICROCOPY_SITE_FRESHNESS_FILTER.recent;
    case SITE_FRESHNESS_FILTER.STALE:
      return MICROCOPY_SITE_FRESHNESS_FILTER.stale;
    case SITE_FRESHNESS_FILTER.MISSING:
      return MICROCOPY_SITE_FRESHNESS_FILTER.missing;
  }
}

export type SiteHealthFilterEntry = {
  siteId: string;
  classificationCode: string | null;
  /** Nome do site (busca S058). */
  name: string;
  /** Atualidade S059 (filtro S065). */
  freshnessKind: HealthFreshnessKind;
};

export const MICROCOPY_SITE_NAME_SEARCH = {
  label: "Buscar por nome",
  placeholder: "Digite parte do nome",
  hint: "Busca local no nome já carregado — sem nova verificação.",
  empty: "Nenhum site encontrado com esse nome.",
  clear: "Limpar busca",
} as const;

/** Contagem de resultados visíveis (SPRINT-066) — distinta do resumo S060. */
export const MICROCOPY_VISIBLE_SITES_COUNT = {
  singular: "1 site visível",
  plural: (n: number) => `${n} sites visíveis`,
} as const;

/** Formata N a partir de `visible.length` (inclui 0). */
export function formatVisibleSitesCount(visibleCount: number): string {
  const n = Math.max(0, Math.floor(visibleCount));
  if (n === 1) return MICROCOPY_VISIBLE_SITES_COUNT.singular;
  return MICROCOPY_VISIBLE_SITES_COUNT.plural(n);
}

export const MICROCOPY_SITE_HEALTH_COUNTS = {
  title: "Saúde dos sites carregados",
  unclassified: "Sem classificação",
  total: "Total",
  hint: "Resumo local da lista carregada — independente dos filtros da tela.",
} as const;

/** Selo no card quando classificationCode é null (SPRINT-061; alinhado à S060). */
export function isUnclassifiedHealthCode(
  classificationCode: string | null | undefined,
): boolean {
  return classificationCode == null;
}

export type SiteHealthBucketCounts = {
  healthy: number;
  failure: number;
  inconclusive: number;
  suspect: number;
  unclassified: number;
  total: number;
};

/**
 * Conta cada site uma vez nos buckets S055 + Sem classificação.
 * Soma dos buckets = total; lista vazia → todos zero.
 */
export function countSitesByHealthBucket(
  entries: Pick<SiteHealthFilterEntry, "classificationCode">[],
): SiteHealthBucketCounts {
  const counts: SiteHealthBucketCounts = {
    healthy: 0,
    failure: 0,
    inconclusive: 0,
    suspect: 0,
    unclassified: 0,
    total: entries.length,
  };
  for (const entry of entries) {
    const bucket = siteHealthBucket(entry.classificationCode);
    switch (bucket) {
      case SITE_HEALTH_FILTER.HEALTHY:
        counts.healthy += 1;
        break;
      case SITE_HEALTH_FILTER.FAILURE:
        counts.failure += 1;
        break;
      case SITE_HEALTH_FILTER.INCONCLUSIVE:
        counts.inconclusive += 1;
        break;
      case SITE_HEALTH_FILTER.SUSPECT:
        counts.suspect += 1;
        break;
      default:
        counts.unclassified += 1;
        break;
    }
  }
  return counts;
}

/** NFD + remove diacríticos; lower-case. */
export function normalizeSiteNameForSearch(value: string): string {
  return value
    .normalize("NFD")
    .replace(/\p{M}/gu, "")
    .toLowerCase();
}

/**
 * Filtra por trecho no `name` (case/acento-insensitive; trim na consulta).
 * Consulta vazia → lista intacta (preserva ordem).
 */
export function filterSitesByName<T extends { name: string }>(
  entries: T[],
  query: string,
): T[] {
  const needle = normalizeSiteNameForSearch(query.trim());
  if (!needle) return entries;
  return entries.filter((e) =>
    normalizeSiteNameForSearch(e.name).includes(needle),
  );
}

/** Preserva ordem relativa; Todos = lista completa. */
export function filterSitesByHealth<
  T extends Pick<SiteHealthFilterEntry, "classificationCode">,
>(entries: T[], filter: SiteHealthFilter): T[] {
  if (filter === SITE_HEALTH_FILTER.ALL) return entries;
  return entries.filter(
    (e) => siteHealthBucket(e.classificationCode) === filter,
  );
}

/** Preserva ordem relativa; Todos = lista completa. Fonte = freshness.kind. */
export function filterSitesByFreshness<
  T extends Pick<SiteHealthFilterEntry, "freshnessKind">,
>(entries: T[], filter: SiteFreshnessFilter): T[] {
  if (filter === SITE_FRESHNESS_FILTER.ALL) return entries;
  return entries.filter((e) => e.freshnessKind === filter);
}

/**
 * Ordena estável: CONFIRMED_FAILURE primeiro; demais na ordem original.
 * Suspeitos e outras classificações ficam no grupo não-falha.
 */
export function sortSitesByHealthFailureFirst<
  T extends { classificationCode: string | null },
>(entries: T[]): T[] {
  return entries
    .map((entry, index) => ({ entry, index }))
    .sort((a, b) => {
      const aFail =
        a.entry.classificationCode === CLASSIFICATION.CONFIRMED_FAILURE
          ? 0
          : 1;
      const bFail =
        b.entry.classificationCode === CLASSIFICATION.CONFIRMED_FAILURE
          ? 0
          : 1;
      if (aFail !== bFail) return aFail - bFail;
      return a.index - b.index;
    })
    .map(({ entry }) => entry);
}

/** Modo de ordenação da lista (SPRINT-068) — só na visualização atual. */
export const SITE_LIST_SORT = {
  HEALTH: "HEALTH",
  NAME: "NAME",
} as const;

export type SiteListSort =
  (typeof SITE_LIST_SORT)[keyof typeof SITE_LIST_SORT];

export const SITE_LIST_SORT_OPTIONS: SiteListSort[] = [
  SITE_LIST_SORT.HEALTH,
  SITE_LIST_SORT.NAME,
];

export const MICROCOPY_SITE_LIST_SORT = {
  legend: "Ordenar por",
  health: "Saúde",
  name: "Nome",
  hint: "Ordenação local dos cards já carregados — sem nova verificação.",
} as const;

export function siteListSortLabel(sort: SiteListSort): string {
  switch (sort) {
    case SITE_LIST_SORT.HEALTH:
      return MICROCOPY_SITE_LIST_SORT.health;
    case SITE_LIST_SORT.NAME:
      return MICROCOPY_SITE_LIST_SORT.name;
  }
}

/**
 * Ordena A→Z por `name` com localeCompare pt-BR.
 * Empate: posição em `healthOrderIds` (ordem de saúde original).
 */
export function sortSitesByNameAsc<T extends { siteId: string; name: string }>(
  entries: T[],
  healthOrderIds: readonly string[],
): T[] {
  const healthIndex = new Map(
    healthOrderIds.map((id, index) => [id, index] as const),
  );
  return entries
    .map((entry, index) => ({ entry, index }))
    .sort((a, b) => {
      const byName = a.entry.name.localeCompare(b.entry.name, "pt-BR");
      if (byName !== 0) return byName;
      const aHealth = healthIndex.get(a.entry.siteId);
      const bHealth = healthIndex.get(b.entry.siteId);
      if (aHealth != null && bHealth != null && aHealth !== bHealth) {
        return aHealth - bHealth;
      }
      return a.index - b.index;
    })
    .map(({ entry }) => entry);
}

/** Prefixo da chave sessionStorage do filtro de saúde (SPRINT-069). */
export const SITE_HEALTH_FILTER_SESSION_PREFIX = "sites.healthFilter:";

export function siteHealthFilterSessionKey(organizationId: string): string {
  return `${SITE_HEALTH_FILTER_SESSION_PREFIX}${organizationId}`;
}

/** Valida raw contra opções conhecidas; inválido → null. */
export function parseStoredSiteHealthFilter(
  raw: string | null | undefined,
): SiteHealthFilter | null {
  if (raw == null || raw === "") return null;
  return (SITE_HEALTH_FILTER_OPTIONS as readonly string[]).includes(raw)
    ? (raw as SiteHealthFilter)
    : null;
}

/**
 * Lê preferência da org em sessionStorage.
 * Sem orgId / ausente / inválido / falha → ALL (sem lançar).
 */
export function readSiteHealthFilterFromSession(
  organizationId: string,
): SiteHealthFilter {
  if (!organizationId) return SITE_HEALTH_FILTER.ALL;
  try {
    const raw = sessionStorage.getItem(
      siteHealthFilterSessionKey(organizationId),
    );
    return parseStoredSiteHealthFilter(raw) ?? SITE_HEALTH_FILTER.ALL;
  } catch {
    return SITE_HEALTH_FILTER.ALL;
  }
}

/**
 * Grava filtro da org. ALL remove a chave. Falha de storage é engolida.
 */
export function writeSiteHealthFilterToSession(
  organizationId: string,
  filter: SiteHealthFilter,
): void {
  if (!organizationId) return;
  try {
    const key = siteHealthFilterSessionKey(organizationId);
    if (filter === SITE_HEALTH_FILTER.ALL) {
      sessionStorage.removeItem(key);
    } else {
      sessionStorage.setItem(key, filter);
    }
  } catch {
    // preferência permanece só em memória
  }
}

/** Prefixo sessionStorage do filtro de atualidade (SPRINT-071). */
export const SITE_FRESHNESS_FILTER_SESSION_PREFIX = "sites.freshnessFilter:";

export function siteFreshnessFilterSessionKey(organizationId: string): string {
  return `${SITE_FRESHNESS_FILTER_SESSION_PREFIX}${organizationId}`;
}

export function parseStoredSiteFreshnessFilter(
  raw: string | null | undefined,
): SiteFreshnessFilter | null {
  if (raw == null || raw === "") return null;
  return (SITE_FRESHNESS_FILTER_OPTIONS as readonly string[]).includes(raw)
    ? (raw as SiteFreshnessFilter)
    : null;
}

export function readSiteFreshnessFilterFromSession(
  organizationId: string,
): SiteFreshnessFilter {
  if (!organizationId) return SITE_FRESHNESS_FILTER.ALL;
  try {
    const raw = sessionStorage.getItem(
      siteFreshnessFilterSessionKey(organizationId),
    );
    return parseStoredSiteFreshnessFilter(raw) ?? SITE_FRESHNESS_FILTER.ALL;
  } catch {
    return SITE_FRESHNESS_FILTER.ALL;
  }
}

/** ALL remove a chave. Falha de storage é engolida. */
export function writeSiteFreshnessFilterToSession(
  organizationId: string,
  filter: SiteFreshnessFilter,
): void {
  if (!organizationId) return;
  try {
    const key = siteFreshnessFilterSessionKey(organizationId);
    if (filter === SITE_FRESHNESS_FILTER.ALL) {
      sessionStorage.removeItem(key);
    } else {
      sessionStorage.setItem(key, filter);
    }
  } catch {
    // preferência permanece só em memória
  }
}

/** Prefixo sessionStorage da busca por nome (SPRINT-072). */
export const SITE_NAME_SEARCH_SESSION_PREFIX = "sites.nameSearch:";

/** Limite de caracteres persistidos (GO SPRINT-072). */
export const SITE_NAME_SEARCH_SESSION_MAX_LENGTH = 200;

export function siteNameSearchSessionKey(organizationId: string): string {
  return `${SITE_NAME_SEARCH_SESSION_PREFIX}${organizationId}`;
}

/**
 * Normaliza texto para persistência: trim vazio → ""; senão corta em 200.
 * Não altera espaços internos quando há conteúdo.
 */
export function normalizeSiteNameSearchForSession(
  raw: string | null | undefined,
): string {
  if (raw == null) return "";
  if (raw.trim() === "") return "";
  return raw.slice(0, SITE_NAME_SEARCH_SESSION_MAX_LENGTH);
}

/**
 * Lê busca da org em sessionStorage.
 * Sem orgId / ausente / só espaços / falha → "" (sem lançar).
 * Valor longo é truncado ao restaurar.
 */
export function readSiteNameSearchFromSession(organizationId: string): string {
  if (!organizationId) return "";
  try {
    const raw = sessionStorage.getItem(
      siteNameSearchSessionKey(organizationId),
    );
    return normalizeSiteNameSearchForSession(raw);
  } catch {
    return "";
  }
}

/**
 * Grava texto da busca. Trim vazio remove a chave. Falha engolida.
 * Persistido = até 200 chars (sem trim de conteúdo interno).
 */
export function writeSiteNameSearchToSession(
  organizationId: string,
  query: string,
): void {
  if (!organizationId) return;
  try {
    const key = siteNameSearchSessionKey(organizationId);
    const normalized = normalizeSiteNameSearchForSession(query);
    if (normalized === "") {
      sessionStorage.removeItem(key);
    } else {
      sessionStorage.setItem(key, normalized);
    }
  } catch {
    // preferência permanece só em memória
  }
}

/** Prefixo sessionStorage do modo de ordenação (SPRINT-073). */
export const SITE_LIST_SORT_SESSION_PREFIX = "sites.listSort:";

export function siteListSortSessionKey(organizationId: string): string {
  return `${SITE_LIST_SORT_SESSION_PREFIX}${organizationId}`;
}

/** Valida raw contra HEALTH/NAME; inválido → null. */
export function parseStoredSiteListSort(
  raw: string | null | undefined,
): SiteListSort | null {
  if (raw == null || raw === "") return null;
  return (SITE_LIST_SORT_OPTIONS as readonly string[]).includes(raw)
    ? (raw as SiteListSort)
    : null;
}

/**
 * Lê preferência da org em sessionStorage.
 * Sem orgId / ausente / inválido / falha → HEALTH (sem lançar).
 */
export function readSiteListSortFromSession(
  organizationId: string,
): SiteListSort {
  if (!organizationId) return SITE_LIST_SORT.HEALTH;
  try {
    const raw = sessionStorage.getItem(siteListSortSessionKey(organizationId));
    return parseStoredSiteListSort(raw) ?? SITE_LIST_SORT.HEALTH;
  } catch {
    return SITE_LIST_SORT.HEALTH;
  }
}

/**
 * Grava ordenação da org. HEALTH remove a chave. Falha engolida.
 */
export function writeSiteListSortToSession(
  organizationId: string,
  sort: SiteListSort,
): void {
  if (!organizationId) return;
  try {
    const key = siteListSortSessionKey(organizationId);
    if (sort === SITE_LIST_SORT.HEALTH) {
      sessionStorage.removeItem(key);
    } else {
      sessionStorage.setItem(key, sort);
    }
  } catch {
    // preferência permanece só em memória
  }
}
