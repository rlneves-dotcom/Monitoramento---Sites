"use client";

import { useMemo, useState } from "react";
import { SiteHealthHomeSummary } from "@/components/SiteHealthHomeSummary";
import type { SiteHealthHomeRow } from "@/lib/health-home-summary";
import {
  COMPARE_MAX_SITES,
  COMPARE_MIN_SITES,
  MICROCOPY_COMPARE,
  canAddAnotherSelection,
  filterComparableSitesByName,
  listComparableSiteOptions,
  resolveCompareSelection,
  type ComparableSiteOption,
} from "@/lib/health-site-compare";

export type CompareSiteInput = {
  id: string;
  name: string;
  active: boolean;
};

export type CompareRowPayload = {
  siteId: string;
  row: SiteHealthHomeRow | null;
  summaryAbsent: boolean;
};

export function SiteHealthComparePanel({
  organizationId,
  sites,
  rowsBySiteId,
}: {
  organizationId: string;
  sites: CompareSiteInput[];
  rowsBySiteId: Record<string, CompareRowPayload>;
}) {
  const eligible = useMemo(
    () => listComparableSiteOptions(sites),
    [sites],
  );
  const [query, setQuery] = useState("");
  const [selectedIds, setSelectedIds] = useState<string[]>([]);

  // Troca de org remonta o componente (key no page); estado local limpa.

  const filtered = useMemo(
    () => filterComparableSitesByName(eligible, query),
    [eligible, query],
  );

  const selected = useMemo(
    () => resolveCompareSelection(selectedIds, eligible),
    [selectedIds, eligible],
  );

  function toggle(id: string) {
    setSelectedIds((prev) => {
      if (prev.includes(id)) return prev.filter((x) => x !== id);
      if (!canAddAnotherSelection(prev.length)) return prev;
      return [...prev, id];
    });
  }

  if (eligible.length < COMPARE_MIN_SITES) {
    return (
      <section className="form-panel" aria-label={MICROCOPY_COMPARE.title}>
        <h2 style={{ fontSize: "1.1rem", marginTop: 0 }}>
          {MICROCOPY_COMPARE.title}
        </h2>
        <p className="hint" role="status">
          {MICROCOPY_COMPARE.emptyTooFew}
        </p>
        <p className="hint">{MICROCOPY_COMPARE.inactiveExcluded}</p>
        <p className="hint" data-org={organizationId}>
          {MICROCOPY_COMPARE.hint}
        </p>
      </section>
    );
  }

  return (
    <section className="form-panel" aria-label={MICROCOPY_COMPARE.title}>
      <h2 style={{ fontSize: "1.1rem", marginTop: 0 }}>
        {MICROCOPY_COMPARE.title}
      </h2>
      <p className="hint" role="note">
        {MICROCOPY_COMPARE.hint}
      </p>
      <p className="hint">{MICROCOPY_COMPARE.inactiveExcluded}</p>

      <label className="hint" htmlFor="compare-search">
        {MICROCOPY_COMPARE.searchLabel}
      </label>
      <input
        id="compare-search"
        className="input"
        type="search"
        value={query}
        onChange={(e) => setQuery(e.target.value)}
        placeholder={MICROCOPY_COMPARE.searchPlaceholder}
        style={{ width: "100%", maxWidth: "24rem", marginBottom: "0.75rem" }}
      />

      <p className="hint">{MICROCOPY_COMPARE.selectLabel}</p>
      {!canAddAnotherSelection(selected.length) ? (
        <p className="hint" role="status">
          {MICROCOPY_COMPARE.limitReached}
        </p>
      ) : null}

      <ul
        className="timeline"
        style={{ listStyle: "none", padding: 0, marginBottom: "1rem" }}
      >
        {filtered.map((opt) => {
          const checked = selectedIds.includes(opt.id);
          const disabled =
            !checked && !canAddAnotherSelection(selectedIds.length);
          return (
            <li key={opt.id} style={{ marginBottom: "0.35rem" }}>
              <label
                style={{
                  display: "flex",
                  gap: "0.5rem",
                  alignItems: "center",
                  opacity: disabled ? 0.55 : 1,
                }}
              >
                <input
                  type="checkbox"
                  checked={checked}
                  disabled={disabled}
                  onChange={() => toggle(opt.id)}
                />
                <span>{opt.name}</span>
              </label>
            </li>
          );
        })}
      </ul>

      {selected.length < COMPARE_MIN_SITES ? (
        <p className="hint" role="status">
          {MICROCOPY_COMPARE.needSelection}
        </p>
      ) : (
        <>
          <p className="hint">
            <strong>{MICROCOPY_COMPARE.selectedOrder}:</strong>{" "}
            {selected.map((s) => s.name).join(" → ")}
          </p>
          <div
            style={{
              display: "grid",
              gridTemplateColumns: `repeat(${selected.length}, minmax(12rem, 1fr))`,
              gap: "1rem",
              marginTop: "0.75rem",
            }}
          >
            {selected.map((opt) => (
              <CompareColumn
                key={opt.id}
                option={opt}
                payload={rowsBySiteId[opt.id]}
              />
            ))}
          </div>
        </>
      )}
    </section>
  );
}

function CompareColumn({
  option,
  payload,
}: {
  option: ComparableSiteOption;
  payload: CompareRowPayload | undefined;
}) {
  return (
    <div
      className="form-panel"
      style={{ margin: 0, padding: "0.75rem" }}
      data-site-id={option.id}
    >
      <h3 style={{ fontSize: "1rem", marginTop: 0 }}>{option.name}</h3>
      {!payload || payload.row === null ? (
        <p className="hint" role="status">
          {MICROCOPY_COMPARE.unavailable}
        </p>
      ) : payload.summaryAbsent ? (
        <>
          <p className="hint" role="status">
            {MICROCOPY_COMPARE.missing}
          </p>
          <SiteHealthHomeSummary row={payload.row} />
        </>
      ) : (
        <SiteHealthHomeSummary row={payload.row} />
      )}
    </div>
  );
}
