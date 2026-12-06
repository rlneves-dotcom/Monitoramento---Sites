import Link from "next/link";
import {
  MICROCOPY_TIMELINE,
  formatTimelineAt,
  timelineTypeLabel,
  type IncidentTimelineView,
} from "@/lib/incident-timeline";
import { MICROCOPY_TIMELINE_EXPORT } from "@/lib/incident-timeline-export";

export function IncidentTimelinePanel({
  timeline,
  organizationId,
  siteId,
}: {
  timeline: IncidentTimelineView;
  organizationId: string;
  siteId: string;
}) {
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
      {timeline.items.length === 0 ? (
        <p className="hint">{MICROCOPY_TIMELINE.empty}</p>
      ) : (
        <ul className="timeline">
          {timeline.items.map((item) => (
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
