import type { IncidentEvidence, SiteIncident } from "@prisma/client";
import Link from "next/link";
import {
  EVIDENCE_KIND,
  EVIDENCE_TEXT_MAX,
  MICROCOPY_EVIDENCE,
  evidenceKindLabel,
} from "@/lib/incident-evidence";
import { MICROCOPY_EVIDENCE_EXPORT } from "@/lib/incident-evidence-export";
import {
  addIncidentEvidenceAction,
  removeIncidentEvidenceAction,
} from "@/lib/incident-evidence-actions";

export function IncidentEvidencePanel({
  organizationId,
  siteId,
  incidents,
  evidences,
  canExport = false,
}: {
  organizationId: string;
  siteId: string;
  incidents: SiteIncident[];
  evidences: IncidentEvidence[];
  /** Administrador (owner) — SPRINT-039. */
  canExport?: boolean;
}) {
  const byIncident = new Map<string, IncidentEvidence[]>();
  for (const e of evidences) {
    const list = byIncident.get(e.incidentId) ?? [];
    list.push(e);
    byIncident.set(e.incidentId, list);
  }

  if (incidents.length === 0) return null;

  return (
    <section
      className="form-panel"
      aria-label={MICROCOPY_EVIDENCE.title}
      style={{ marginTop: "1rem" }}
    >
      <h2 style={{ fontSize: "1.1rem", marginTop: 0 }}>
        {MICROCOPY_EVIDENCE.title}
      </h2>
      <p className="hint">{MICROCOPY_EVIDENCE.hint}</p>
      <p className="hint" role="note">
        {MICROCOPY_EVIDENCE.labelNotDiagnosis}
      </p>

      {incidents.map((inc) => {
        const list = byIncident.get(inc.id) ?? [];
        return (
          <div key={inc.id} style={{ marginTop: "1rem" }}>
            <h3 style={{ fontSize: "1rem", marginBottom: "0.35rem" }}>
              Incidente {inc.status} · {inc.condition}
            </h3>
            <p className="hint">
              Início:{" "}
              {inc.startedAt.toLocaleString("pt-BR", {
                timeZone: "America/Sao_Paulo",
              })}
            </p>

            {canExport ? (
              <p className="hint" style={{ marginBottom: "0.5rem" }}>
                <Link
                  className="btn btn-secondary"
                  href={`/org/${organizationId}/sites/${siteId}/evidencias/${inc.id}/csv`}
                >
                  {MICROCOPY_EVIDENCE_EXPORT.download}
                </Link>{" "}
                <span className="hint">{MICROCOPY_EVIDENCE_EXPORT.hint}</span>
              </p>
            ) : null}

            {list.length === 0 ? (
              <p className="hint">{MICROCOPY_EVIDENCE.empty}</p>
            ) : (
              <ul className="timeline">
                {list.map((e) => (
                  <li key={e.id}>
                    <strong>
                      {evidenceKindLabel(e.evidenceKind, e.isHypothesis)}
                    </strong>{" "}
                    · {e.source} ·{" "}
                    {e.occurredAt.toLocaleString("pt-BR", {
                      timeZone: "America/Sao_Paulo",
                    })}
                    <p className="hint">{e.description}</p>
                    {e.versionRef ? (
                      <p className="hint">versão: {e.versionRef}</p>
                    ) : null}
                    <form
                      action={removeIncidentEvidenceAction.bind(
                        null,
                        organizationId,
                        siteId,
                        e.id,
                      )}
                      style={{ marginTop: "0.35rem" }}
                    >
                      <button type="submit" className="btn btn-secondary">
                        {MICROCOPY_EVIDENCE.remove}
                      </button>
                    </form>
                  </li>
                ))}
              </ul>
            )}

            <form
              action={addIncidentEvidenceAction.bind(
                null,
                organizationId,
                siteId,
                inc.id,
              )}
              style={{ marginTop: "0.75rem" }}
            >
              <label>
                {MICROCOPY_EVIDENCE.kind}
                <select
                  name="evidenceKind"
                  defaultValue={EVIDENCE_KIND.MANUAL_OBSERVATION}
                  style={{
                    display: "block",
                    width: "100%",
                    marginTop: "0.35rem",
                  }}
                >
                  <option value={EVIDENCE_KIND.MANUAL_OBSERVATION}>
                    {MICROCOPY_EVIDENCE.manual}
                  </option>
                  <option value={EVIDENCE_KIND.VERSION_REF}>
                    {MICROCOPY_EVIDENCE.versionRef}
                  </option>
                </select>
              </label>
              <label>
                {MICROCOPY_EVIDENCE.description}
                <textarea
                  name="description"
                  required
                  maxLength={EVIDENCE_TEXT_MAX}
                  rows={3}
                  style={{
                    display: "block",
                    width: "100%",
                    marginTop: "0.35rem",
                  }}
                />
              </label>
              <label>
                {MICROCOPY_EVIDENCE.version}
                <input
                  name="versionRef"
                  type="text"
                  maxLength={EVIDENCE_TEXT_MAX}
                  style={{
                    display: "block",
                    width: "100%",
                    marginTop: "0.35rem",
                  }}
                />
              </label>
              <label>
                {MICROCOPY_EVIDENCE.occurredAt}
                <input
                  name="occurredAt"
                  type="datetime-local"
                  style={{
                    display: "block",
                    width: "100%",
                    marginTop: "0.35rem",
                  }}
                />
              </label>
              <label style={{ display: "block", marginTop: "0.5rem" }}>
                <input name="isHypothesis" type="checkbox" />{" "}
                {MICROCOPY_EVIDENCE.hypothesis}
              </label>
              <button
                type="submit"
                className="btn"
                style={{ marginTop: "0.5rem" }}
              >
                {MICROCOPY_EVIDENCE.add}
              </button>
            </form>
          </div>
        );
      })}
    </section>
  );
}
