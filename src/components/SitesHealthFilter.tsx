"use client";

import {
  Children,
  createContext,
  isValidElement,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from "react";
import {
  MICROCOPY_SITE_FRESHNESS_FILTER,
  MICROCOPY_SITE_HEALTH_COUNTS,
  MICROCOPY_SITE_HEALTH_FILTER,
  MICROCOPY_SITE_LIST_SORT,
  MICROCOPY_SITE_NAME_SEARCH,
  SITE_FRESHNESS_FILTER,
  SITE_FRESHNESS_FILTER_OPTIONS,
  SITE_HEALTH_FILTER,
  SITE_HEALTH_FILTER_OPTIONS,
  SITE_LIST_SORT,
  SITE_LIST_SORT_OPTIONS,
  countSitesByHealthBucket,
  filterSitesByFreshness,
  filterSitesByHealth,
  filterSitesByName,
  formatVisibleSitesCount,
  SITE_NAME_SEARCH_SESSION_MAX_LENGTH,
  readSiteFreshnessFilterFromSession,
  readSiteHealthFilterFromSession,
  readSiteListSortFromSession,
  readSiteNameSearchFromSession,
  siteFreshnessFilterLabel,
  siteHealthFilterLabel,
  siteListSortLabel,
  sortSitesByNameAsc,
  writeSiteFreshnessFilterToSession,
  writeSiteHealthFilterToSession,
  writeSiteListSortToSession,
  writeSiteNameSearchToSession,
  type SiteFreshnessFilter,
  type SiteHealthFilter,
  type SiteHealthFilterEntry,
  type SiteListSort,
} from "@/lib/sites-health-filter";

const VisibleIdsContext = createContext<Set<string> | null>(null);

function siteIdFromChild(child: ReactNode): string | null {
  if (!isValidElement(child)) return null;
  const props = child.props as { siteId?: unknown };
  return typeof props.siteId === "string" ? props.siteId : null;
}

function orderChildrenBySiteIds(
  children: ReactNode,
  orderedVisibleIds: string[],
): ReactNode[] {
  const list = Children.toArray(children);
  const byId = new Map<string, ReactNode>();
  for (const child of list) {
    const id = siteIdFromChild(child);
    if (id) byId.set(id, child);
  }
  const visibleSet = new Set(orderedVisibleIds);
  const ordered: ReactNode[] = [];
  for (const id of orderedVisibleIds) {
    const child = byId.get(id);
    if (child) ordered.push(child);
  }
  for (const child of list) {
    const id = siteIdFromChild(child);
    if (!id || visibleSet.has(id)) continue;
    ordered.push(child);
  }
  return ordered;
}

function SitesHealthCountsSummary({
  entries,
}: {
  entries: SiteHealthFilterEntry[];
}) {
  const counts = useMemo(() => countSitesByHealthBucket(entries), [entries]);
  const items: { label: string; value: number }[] = [
    { label: MICROCOPY_SITE_HEALTH_FILTER.healthy, value: counts.healthy },
    { label: MICROCOPY_SITE_HEALTH_FILTER.failure, value: counts.failure },
    {
      label: MICROCOPY_SITE_HEALTH_FILTER.inconclusive,
      value: counts.inconclusive,
    },
    { label: MICROCOPY_SITE_HEALTH_FILTER.suspect, value: counts.suspect },
    {
      label: MICROCOPY_SITE_HEALTH_COUNTS.unclassified,
      value: counts.unclassified,
    },
    { label: MICROCOPY_SITE_HEALTH_COUNTS.total, value: counts.total },
  ];

  return (
    <section
      className="sites-health-counts"
      aria-labelledby="sites-health-counts-title"
      style={{ margin: "0 0 0.85rem" }}
    >
      <h2
        id="sites-health-counts-title"
        className="hint"
        style={{ margin: "0 0 0.35rem", fontSize: "1rem" }}
      >
        {MICROCOPY_SITE_HEALTH_COUNTS.title}
      </h2>
      <p className="hint" role="note" style={{ marginTop: 0 }}>
        {MICROCOPY_SITE_HEALTH_COUNTS.hint}
      </p>
      <ul
        className="actions"
        style={{
          listStyle: "none",
          margin: 0,
          padding: 0,
          flexWrap: "wrap",
          gap: "0.5rem",
        }}
      >
        {items.map((item) => (
          <li
            key={item.label}
            className="badge"
            style={{ margin: 0 }}
            aria-label={`${item.label}: ${item.value}`}
          >
            <span>{item.label}</span>
            <strong style={{ marginLeft: "0.35rem" }}>{item.value}</strong>
          </li>
        ))}
      </ul>
    </section>
  );
}

export function SitesHealthFilter({
  organizationId,
  entries,
  children,
}: {
  organizationId: string;
  entries: SiteHealthFilterEntry[];
  children: ReactNode;
}) {
  const [filter, setFilter] = useState<SiteHealthFilter>(
    SITE_HEALTH_FILTER.ALL,
  );
  const [freshnessFilter, setFreshnessFilter] = useState<SiteFreshnessFilter>(
    SITE_FRESHNESS_FILTER.ALL,
  );
  const [nameQuery, setNameQuery] = useState("");
  const [listSort, setListSort] = useState<SiteListSort>(SITE_LIST_SORT.HEALTH);

  useEffect(() => {
    if (!organizationId) {
      setFilter(SITE_HEALTH_FILTER.ALL);
      setFreshnessFilter(SITE_FRESHNESS_FILTER.ALL);
      setNameQuery("");
      setListSort(SITE_LIST_SORT.HEALTH);
      return;
    }
    setFilter(readSiteHealthFilterFromSession(organizationId));
    setFreshnessFilter(readSiteFreshnessFilterFromSession(organizationId));
    setNameQuery(readSiteNameSearchFromSession(organizationId));
    setListSort(readSiteListSortFromSession(organizationId));
  }, [organizationId]);

  function selectHealthFilter(next: SiteHealthFilter) {
    setFilter(next);
    if (organizationId) {
      writeSiteHealthFilterToSession(organizationId, next);
    }
  }

  function selectFreshnessFilter(next: SiteFreshnessFilter) {
    setFreshnessFilter(next);
    if (organizationId) {
      writeSiteFreshnessFilterToSession(organizationId, next);
    }
  }

  function selectNameQuery(next: string) {
    const value = next.slice(0, SITE_NAME_SEARCH_SESSION_MAX_LENGTH);
    setNameQuery(value);
    if (organizationId) {
      writeSiteNameSearchToSession(organizationId, value);
    }
  }

  function selectListSort(next: SiteListSort) {
    setListSort(next);
    if (organizationId) {
      writeSiteListSortToSession(organizationId, next);
    }
  }

  const healthOrderIds = useMemo(
    () => entries.map((e) => e.siteId),
    [entries],
  );
  const visible = useMemo(() => {
    const byHealth = filterSitesByHealth(entries, filter);
    const byFreshness = filterSitesByFreshness(byHealth, freshnessFilter);
    return filterSitesByName(byFreshness, nameQuery);
  }, [entries, filter, freshnessFilter, nameQuery]);
  const displayOrder = useMemo(() => {
    if (listSort === SITE_LIST_SORT.NAME) {
      return sortSitesByNameAsc(visible, healthOrderIds);
    }
    return visible;
  }, [listSort, visible, healthOrderIds]);
  const visibleIds = useMemo(
    () => new Set(visible.map((e) => e.siteId)),
    [visible],
  );
  const orderedChildren = useMemo(() => {
    if (listSort === SITE_LIST_SORT.HEALTH) {
      return Children.toArray(children);
    }
    return orderChildrenBySiteIds(
      children,
      displayOrder.map((e) => e.siteId),
    );
  }, [children, listSort, displayOrder]);
  const searchActive = nameQuery.trim().length > 0;
  const filtersActive =
    searchActive ||
    filter !== SITE_HEALTH_FILTER.ALL ||
    freshnessFilter !== SITE_FRESHNESS_FILTER.ALL;
  const listEmpty = entries.length > 0 && visible.length === 0;

  function resetAllFilters() {
    selectHealthFilter(SITE_HEALTH_FILTER.ALL);
    selectFreshnessFilter(SITE_FRESHNESS_FILTER.ALL);
    selectNameQuery("");
  }

  return (
    <div>
      <SitesHealthCountsSummary entries={entries} />
      <p className="hint" role="note">
        {MICROCOPY_SITE_HEALTH_FILTER.hint}
      </p>
      <fieldset
        style={{
          border: 0,
          padding: 0,
          margin: "0 0 0.75rem",
        }}
      >
        <legend className="hint" style={{ padding: 0 }}>
          {MICROCOPY_SITE_HEALTH_FILTER.legend}
        </legend>
        <div
          className="actions"
          style={{ flexWrap: "wrap", gap: "0.5rem", marginTop: "0.35rem" }}
        >
          {SITE_HEALTH_FILTER_OPTIONS.map((option) => {
            const selected = filter === option;
            const id = `sites-health-filter-${option}`;
            return (
              <label
                key={option}
                htmlFor={id}
                className={`btn btn-secondary${selected ? " is-active" : ""}`}
                style={{ cursor: "pointer", outlineOffset: "2px" }}
              >
                <input
                  id={id}
                  type="radio"
                  name="sites-health-filter"
                  value={option}
                  checked={selected}
                  onChange={() => selectHealthFilter(option)}
                  style={{ marginRight: "0.35rem" }}
                />
                {siteHealthFilterLabel(option)}
              </label>
            );
          })}
        </div>
      </fieldset>

      <p className="hint" role="note">
        {MICROCOPY_SITE_FRESHNESS_FILTER.hint}
      </p>
      <fieldset
        style={{
          border: 0,
          padding: 0,
          margin: "0 0 0.75rem",
        }}
      >
        <legend className="hint" style={{ padding: 0 }}>
          {MICROCOPY_SITE_FRESHNESS_FILTER.legend}
        </legend>
        <div
          className="actions"
          style={{ flexWrap: "wrap", gap: "0.5rem", marginTop: "0.35rem" }}
        >
          {SITE_FRESHNESS_FILTER_OPTIONS.map((option) => {
            const selected = freshnessFilter === option;
            const id = `sites-freshness-filter-${option}`;
            return (
              <label
                key={option}
                htmlFor={id}
                className={`btn btn-secondary${selected ? " is-active" : ""}`}
                style={{ cursor: "pointer", outlineOffset: "2px" }}
              >
                <input
                  id={id}
                  type="radio"
                  name="sites-freshness-filter"
                  value={option}
                  checked={selected}
                  onChange={() => selectFreshnessFilter(option)}
                  style={{ marginRight: "0.35rem" }}
                />
                {siteFreshnessFilterLabel(option)}
              </label>
            );
          })}
        </div>
      </fieldset>

      <div style={{ margin: "0 0 0.75rem" }}>
        <label
          htmlFor="sites-name-search"
          className="hint"
          style={{ display: "block", marginBottom: "0.35rem" }}
        >
          {MICROCOPY_SITE_NAME_SEARCH.label}
        </label>
        <p
          id="sites-name-search-hint"
          className="hint"
          role="note"
          style={{ marginTop: 0 }}
        >
          {MICROCOPY_SITE_NAME_SEARCH.hint}
        </p>
        <div className="actions" style={{ flexWrap: "wrap", gap: "0.5rem" }}>
          <input
            id="sites-name-search"
            type="search"
            value={nameQuery}
            onChange={(e) => selectNameQuery(e.target.value)}
            maxLength={SITE_NAME_SEARCH_SESSION_MAX_LENGTH}
            placeholder={MICROCOPY_SITE_NAME_SEARCH.placeholder}
            aria-describedby="sites-name-search-hint"
            autoComplete="off"
            style={{ minWidth: "12rem", flex: "1 1 12rem" }}
          />
          {searchActive ? (
            <button
              type="button"
              className="btn btn-secondary"
              onClick={() => selectNameQuery("")}
            >
              {MICROCOPY_SITE_NAME_SEARCH.clear}
            </button>
          ) : null}
        </div>
      </div>

      <p className="hint" role="note">
        {MICROCOPY_SITE_LIST_SORT.hint}
      </p>
      <fieldset
        style={{
          border: 0,
          padding: 0,
          margin: "0 0 0.75rem",
        }}
      >
        <legend className="hint" style={{ padding: 0 }}>
          {MICROCOPY_SITE_LIST_SORT.legend}
        </legend>
        <div
          className="actions"
          style={{ flexWrap: "wrap", gap: "0.5rem", marginTop: "0.35rem" }}
        >
          {SITE_LIST_SORT_OPTIONS.map((option) => {
            const selected = listSort === option;
            const id = `sites-list-sort-${option}`;
            return (
              <label
                key={option}
                htmlFor={id}
                className={`btn btn-secondary${selected ? " is-active" : ""}`}
                style={{ cursor: "pointer", outlineOffset: "2px" }}
              >
                <input
                  id={id}
                  type="radio"
                  name="sites-list-sort"
                  value={option}
                  checked={selected}
                  onChange={() => selectListSort(option)}
                  style={{ marginRight: "0.35rem" }}
                />
                {siteListSortLabel(option)}
              </label>
            );
          })}
        </div>
      </fieldset>

      <p
        className="hint"
        role="status"
        aria-live="polite"
        aria-atomic="true"
        style={{ margin: "0 0 0.75rem" }}
      >
        {formatVisibleSitesCount(visible.length)}
      </p>

      {listEmpty ? (
        <div role="status">
          <p className="hint">{MICROCOPY_SITE_FRESHNESS_FILTER.empty}</p>
          {filtersActive ? (
            <button
              type="button"
              className="btn btn-secondary"
              onClick={resetAllFilters}
            >
              {MICROCOPY_SITE_FRESHNESS_FILTER.backAll}
            </button>
          ) : null}
        </div>
      ) : (
        <VisibleIdsContext.Provider value={visibleIds}>
          <div className="site-list">{orderedChildren}</div>
        </VisibleIdsContext.Provider>
      )}
    </div>
  );
}

export function SitesHealthFilterItem({
  siteId,
  children,
}: {
  siteId: string;
  children: ReactNode;
}) {
  const visibleIds = useContext(VisibleIdsContext);
  if (visibleIds && !visibleIds.has(siteId)) return null;
  return <>{children}</>;
}
