"use client";

import { useState } from "react";
import Link from "next/link";
import {
  MICROCOPY_TIMELINE,
  TIMELINE_FILTER,
  filterTimelineItems,
  formatTimelineAt,
  timelineFilterLabel,
  timelineTypeLabel,
  type IncidentTimelineView,
  type TimelineFilter,
} from "@/lib/incident-timeline";
import { MICROCOPY_TIMELINE_EXPORT } from "@/lib/incident-timeline-export";

const FILTER_OPTIONS: TimelineFilter[] = [
  TIMELINE_FILTER.ALL,
  TIMELINE_FILTER.OBSERVATION,
  TIMELINE_FILTER.EVIDENCE,
  TIMELINE_FILTER.ALERT,
];

export function IncidentTimelinePanel({
  timeline,
  organizationId,
  siteId,
}: {
  timeline: IncidentTimelineView;
  organizationId: string;
  siteId: string;
}) {
  const [filter, setFilter] = useState<TimelineFilter>(TIMELINE_FILTER.ALL);
  const visible = filterTimelineItems(timeline.items, filter);
  const hasSourceItems = timeline.items.length > 0;
  const filterEmpty = hasSourceItems && visible.length === 0;

  return (
    <div style={{ marginTop: "1rem" }}>
      <h4 style={{ fontSize: "0.95rem", marginBottom: "0.35rem" }}>
        {MICROCOPY_TIMELINE.title}
      </h4>
      <p className="hint" role="note">
        {MICROCOPY_TIMELINE.hint}
      </p>
      <p className="hint" style={{ marginBottom: "0.5rem" }}>
        <Link
          className="btn btn-secondary"
          href={`/org/${organizationId}/sites/${siteId}/timeline/${timeline.incidentId}/csv`}
        >
          {MICROCOPY_TIMELINE_EXPORT.download}
        </Link>{" "}
        <span className="hint">{MICROCOPY_TIMELINE_EXPORT.hint}</span>
      </p>

      {hasSourceItems ? (
        <fieldset
          style={{
            border: 0,
            padding: 0,
            margin: "0 0 0.75rem",
          }}
        >
          <legend className="hint" style={{ padding: 0 }}>
            {MICROCOPY_TIMELINE.filterLegend}
          </legend>
          <div
            role="radiogroup"
            aria-label={MICROCOPY_TIMELINE.filterLegend}
            className="actions"
            style={{ flexWrap: "wrap", gap: "0.5rem", marginTop: "0.35rem" }}
          >
            {FILTER_OPTIONS.map((option) => {
              const selected = filter === option;
              const id = `timeline-filter-${timeline.incidentId}-${option}`;
              return (
                <label
                  key={option}
                  htmlFor={id}
                  className={`btn btn-secondary${selected ? " is-active" : ""}`}
                  style={{
                    cursor: "pointer",
                    outlineOffset: "2px",
                  }}
                >
                  <input
                    id={id}
                    type="radio"
                    name={`timeline-filter-${timeline.incidentId}`}
                    value={option}
                    checked={selected}
                    onChange={() => setFilter(option)}
                    style={{ marginRight: "0.35rem" }}
                  />
                  {timelineFilterLabel(option)}
                </label>
              );
            })}
          </div>
        </fieldset>
      ) : null}

      {!hasSourceItems ? (
        <p className="hint">{MICROCOPY_TIMELINE.empty}</p>
      ) : filterEmpty ? (
        <div>
          <p className="hint">{MICROCOPY_TIMELINE.filterEmpty}</p>
          <button
            type="button"
            className="btn btn-secondary"
            onClick={() => setFilter(TIMELINE_FILTER.ALL)}
          >
            {MICROCOPY_TIMELINE.filterBackAll}
          </button>
        </div>
      ) : (
        <ul className="timeline">
          {visible.map((item) => (
            <li key={`${item.type}:${item.id}`}>
              <strong>{timelineTypeLabel(item.type)}</strong>
              <span className="hint">
                {" "}
                · {formatTimelineAt(item.at)} · {item.origin}
                {item.statusLabel ? ` · ${item.statusLabel}` : ""}
              </span>
              <p className="hint" style={{ margin: "0.25rem 0 0" }}>
                {item.summary}
              </p>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
