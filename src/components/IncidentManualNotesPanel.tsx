import {
  MICROCOPY_INCIDENT_NOTES,
  formatIncidentNoteAt,
  type IncidentManualNotesList,
} from "@/lib/incident-manual-notes";
import { createIncidentManualNoteAction } from "@/lib/incident-manual-notes-actions";

export function IncidentManualNotesPanel({
  organizationId,
  siteId,
  incidentId,
  notes,
}: {
  organizationId: string;
  siteId: string;
  incidentId: string;
  notes: IncidentManualNotesList;
}) {
  const action = createIncidentManualNoteAction.bind(
    null,
    organizationId,
    siteId,
    incidentId,
  );

  return (
    <section
      aria-label={MICROCOPY_INCIDENT_NOTES.title}
      style={{ marginTop: "1rem" }}
    >
      <h4 style={{ fontSize: "0.95rem", marginBottom: "0.35rem" }}>
        {MICROCOPY_INCIDENT_NOTES.title}
      </h4>
      <p className="hint" role="note">
        {MICROCOPY_INCIDENT_NOTES.hint}
      </p>

      <form action={action} style={{ marginTop: "0.75rem" }}>
        <label
          className="hint"
          htmlFor={`incident-note-${incidentId}`}
          style={{ display: "block" }}
        >
          {MICROCOPY_INCIDENT_NOTES.bodyLabel}
        </label>
        <textarea
          id={`incident-note-${incidentId}`}
          name="body"
          rows={3}
          maxLength={500}
          required
          className="input"
          style={{ width: "100%", marginTop: "0.25rem" }}
          placeholder={MICROCOPY_INCIDENT_NOTES.bodyHint}
        />
        <p className="hint" role="note">
          {MICROCOPY_INCIDENT_NOTES.bodyHint}
        </p>
        <div className="actions" style={{ marginTop: "0.5rem" }}>
          <button type="submit" className="btn btn-primary">
            {MICROCOPY_INCIDENT_NOTES.submit}
          </button>
        </div>
      </form>

      <div style={{ marginTop: "1rem" }}>
        {notes.items.length === 0 ? (
          <p className="hint">{MICROCOPY_INCIDENT_NOTES.empty}</p>
        ) : (
          <ul className="timeline">
            {notes.items.map((entry) => (
              <li key={entry.id}>
                <span className="hint">
                  {formatIncidentNoteAt(entry.createdAt)}
                  {entry.authorEmail ? ` · ${entry.authorEmail}` : ""}
                </span>
                <p className="hint" style={{ margin: "0.25rem 0 0" }}>
                  {entry.body}
                </p>
              </li>
            ))}
          </ul>
        )}
        {notes.hasMore ? (
          <p className="hint">{MICROCOPY_INCIDENT_NOTES.more}</p>
        ) : null}
      </div>
    </section>
  );
}
