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
  SITE_HEALTH_FILTER,
  SITE_HEALTH_FILTER_OPTIONS,
  filterSitesByHealth,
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
  const visible = useMemo(
    () => filterSitesByHealth(entries, filter),
    [entries, filter],
  );
  const visibleIds = useMemo(
    () => new Set(visible.map((e) => e.siteId)),
    [visible],
  );
  const filterEmpty =
    filter !== SITE_HEALTH_FILTER.ALL &&
    entries.length > 0 &&
    visible.length === 0;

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

      {filterEmpty ? (
        <div role="status">
          <p className="hint">{MICROCOPY_SITE_HEALTH_FILTER.empty}</p>
          <button
            type="button"
            className="btn btn-secondary"
            onClick={() => setFilter(SITE_HEALTH_FILTER.ALL)}
          >
            {MICROCOPY_SITE_HEALTH_FILTER.backAll}
          </button>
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
