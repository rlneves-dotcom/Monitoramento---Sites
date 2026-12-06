import {
  MICROCOPY_INCIDENT_NOTES,
  formatOpenIncidentNotesCount,
  type OpenIncidentNotesSummary as NotesSummary,
} from "@/lib/incident-manual-notes";

export function OpenIncidentNotesSummaryBlock({
  summary,
}: {
  summary: NotesSummary | undefined;
}) {
  if (!summary) return null;

  if (summary.status === "UNAVAILABLE") {
    return (
      <p className="hint" role="status">
        <strong>{MICROCOPY_INCIDENT_NOTES.listLabel}:</strong>{" "}
        {MICROCOPY_INCIDENT_NOTES.listUnavailable}
      </p>
    );
  }

  return (
    <div className="hint" role="status">
      <p style={{ margin: 0 }}>
        <strong>{MICROCOPY_INCIDENT_NOTES.listLabel}:</strong>{" "}
        {formatOpenIncidentNotesCount(summary.count)}
      </p>
      {summary.preview ? (
        <p style={{ margin: "0.25rem 0 0" }}>{summary.preview}</p>
      ) : null}
    </div>
  );
}
