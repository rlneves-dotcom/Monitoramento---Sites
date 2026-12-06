"use client";

import {
  createContext,
  useContext,
  useMemo,
  useState,
  type ReactNode,
} from "react";
import {
  MICROCOPY_SITE_HEALTH_FILTER,
  MICROCOPY_SITE_NAME_SEARCH,
  SITE_HEALTH_FILTER,
  SITE_HEALTH_FILTER_OPTIONS,
  filterSitesByHealth,
  filterSitesByName,
  siteHealthFilterLabel,
  type SiteHealthFilter,
  type SiteHealthFilterEntry,
} from "@/lib/sites-health-filter";

const VisibleIdsContext = createContext<Set<string> | null>(null);

export function SitesHealthFilter({
  entries,
  children,
}: {
  entries: SiteHealthFilterEntry[];
  children: ReactNode;
}) {
  const [filter, setFilter] = useState<SiteHealthFilter>(
    SITE_HEALTH_FILTER.ALL,
  );
  const [nameQuery, setNameQuery] = useState("");
  const visible = useMemo(() => {
    const byHealth = filterSitesByHealth(entries, filter);
    return filterSitesByName(byHealth, nameQuery);
  }, [entries, filter, nameQuery]);
  const visibleIds = useMemo(
    () => new Set(visible.map((e) => e.siteId)),
    [visible],
  );
  const searchActive = nameQuery.trim().length > 0;
  const listEmpty = entries.length > 0 && visible.length === 0;

  return (
    <div>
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
          role="radiogroup"
          aria-label={MICROCOPY_SITE_HEALTH_FILTER.legend}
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
                  onChange={() => setFilter(option)}
                  style={{ marginRight: "0.35rem" }}
                />
                {siteHealthFilterLabel(option)}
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
        <p className="hint" role="note" style={{ marginTop: 0 }}>
          {MICROCOPY_SITE_NAME_SEARCH.hint}
        </p>
        <div className="actions" style={{ flexWrap: "wrap", gap: "0.5rem" }}>
          <input
            id="sites-name-search"
            type="search"
            value={nameQuery}
            onChange={(e) => setNameQuery(e.target.value)}
            placeholder={MICROCOPY_SITE_NAME_SEARCH.placeholder}
            autoComplete="off"
            style={{ minWidth: "12rem", flex: "1 1 12rem" }}
          />
          {searchActive ? (
            <button
              type="button"
              className="btn btn-secondary"
              onClick={() => setNameQuery("")}
            >
              {MICROCOPY_SITE_NAME_SEARCH.clear}
            </button>
          ) : null}
        </div>
      </div>

      {listEmpty ? (
        <div role="status">
          <p className="hint">
            {searchActive
              ? MICROCOPY_SITE_NAME_SEARCH.empty
              : MICROCOPY_SITE_HEALTH_FILTER.empty}
          </p>
          {searchActive ? (
            <button
              type="button"
              className="btn btn-secondary"
              onClick={() => setNameQuery("")}
            >
              {MICROCOPY_SITE_NAME_SEARCH.clear}
            </button>
          ) : filter !== SITE_HEALTH_FILTER.ALL ? (
            <button
              type="button"
              className="btn btn-secondary"
              onClick={() => setFilter(SITE_HEALTH_FILTER.ALL)}
            >
              {MICROCOPY_SITE_HEALTH_FILTER.backAll}
            </button>
          ) : null}
        </div>
      ) : (
        <VisibleIdsContext.Provider value={visibleIds}>
          <div className="site-list">{children}</div>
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
