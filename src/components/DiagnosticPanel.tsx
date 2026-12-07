import type {
  IncidentEvidence,
  SiteIncident,
  SiteObservation,
  SiteVersionDeployContext,
} from "@prisma/client";
import Link from "next/link";
import {
  MICROCOPY_DIAG,
  buildDiagnosticPanelForSite,
  type IncidentDiagnosticView,
} from "@/lib/diagnostic-panel";
import {
  computeDiagnosticConfidence,
  confidenceLevelLabel,
  MICROCOPY_CONFIDENCE,
} from "@/lib/diagnostic-confidence";
import { computeAssistedHypotheses } from "@/lib/diagnostic-hypotheses";
import { evidenceKindLabel } from "@/lib/incident-evidence";
import { classificationLabel } from "@/lib/health";
import { DiagnosticHypothesesPanel } from "@/components/DiagnosticHypothesesPanel";
import { IncidentManualNotesPanel } from "@/components/IncidentManualNotesPanel";
import { IncidentTimelinePanel } from "@/components/IncidentTimelinePanel";
import { listIncidentManualNotes } from "@/lib/incident-manual-notes";
import { getIncidentUnifiedTimeline } from "@/lib/incident-timeline";

function ObservationList({ view }: { view: IncidentDiagnosticView }) {
  if (view.observations.status === "NO_INCIDENT_TIME") {
    return <p className="hint">{MICROCOPY_DIAG.noIncidentTime}</p>;
  }
  if (view.observations.status === "EMPTY") {
    return <p className="hint">{MICROCOPY_DIAG.emptyObs}</p>;
  }
  return (
    <>
      <ul className="timeline">
        {view.observations.items.map((o) => (
          <li key={o.id}>
            <strong>{classificationLabel(o.classification)}</strong> ·{" "}
            {o.availabilityResult} ·{" "}
            {o.observedAt.toLocaleString("pt-BR", {
              timeZone: "America/Sao_Paulo",
            })}
            {o.note ? <p className="hint">{o.note}</p> : null}
          </li>
        ))}
      </ul>
      {view.observations.truncated ? (
        <p className="hint">{MICROCOPY_DIAG.truncated}</p>
      ) : null}
    </>
  );
}

function EvidenceList({
  items,
  empty,
  truncated,
}: {
  items: IncidentEvidence[];
  empty: string;
  truncated: boolean;
}) {
  if (items.length === 0) return <p className="hint">{empty}</p>;
  return (
    <>
      <ul className="timeline">
        {items.map((e) => (
          <li key={e.id}>
            <strong>
              {evidenceKindLabel(e.evidenceKind, e.isHypothesis)}
            </strong>{" "}
            ·{" "}
            {e.occurredAt.toLocaleString("pt-BR", {
              timeZone: "America/Sao_Paulo",
            })}
            <p className="hint">{e.description}</p>
            {e.versionRef ? (
              <p className="hint">versão: {e.versionRef}</p>
            ) : null}
          </li>
        ))}
      </ul>
      {truncated ? <p className="hint">{MICROCOPY_DIAG.truncated}</p> : null}
    </>
  );
}

function VersionDeploySection({ view }: { view: IncidentDiagnosticView }) {
  const { versionRefs, deploys, missingVersion, missingDeploy } =
    view.versionDeploy;
  return (
    <>
      {missingVersion ? (
        <p className="hint">{MICROCOPY_DIAG.noVersionRef}</p>
      ) : (
        <ul className="timeline">
          {versionRefs.map((e) => (
            <li key={e.id}>
              <strong>Referência de versão</strong>
              {e.versionRef ? `: ${e.versionRef}` : null}
              <p className="hint">{e.description}</p>
            </li>
          ))}
        </ul>
      )}
      {missingDeploy ? (
        <p className="hint">{MICROCOPY_DIAG.noDeployRef}</p>
      ) : (
        <ul className="timeline">
          {deploys.map(({ record: r, label }) => (
            <li key={r.id}>
              <strong>{r.versionLabel}</strong> · {label} ·{" "}
              {r.deployedAt.toLocaleString("pt-BR", {
                timeZone: r.deployedAtTimezone || "UTC",
              })}
            </li>
          ))}
        </ul>
      )}
      <p className="hint" role="note">
        {MICROCOPY_DIAG.hint}
      </p>
    </>
  );
}

function ConfidenceSection({ view }: { view: IncidentDiagnosticView }) {
  const confidence = computeDiagnosticConfidence(view);
  return (
    <>
      <h4 style={{ fontSize: "0.95rem" }}>{MICROCOPY_CONFIDENCE.title}</h4>
      <p className="hint">{MICROCOPY_CONFIDENCE.hint}</p>
      <p>
        <strong>{MICROCOPY_CONFIDENCE.level}:</strong>{" "}
        {confidenceLevelLabel(confidence.level)}
      </p>
      <p className="hint">{MICROCOPY_CONFIDENCE.factors}</p>
      <ul>
        {confidence.factors.map((f) => (
          <li key={f} className="hint">
            {f}
          </li>
        ))}
      </ul>
      <p className="hint">{MICROCOPY_CONFIDENCE.gaps}</p>
      <ul>
        {confidence.gaps.map((g) => (
          <li key={g} className="hint">
            {g}
          </li>
        ))}
      </ul>
      <p className="hint">{MICROCOPY_CONFIDENCE.contradictions}</p>
      <ul>
        {confidence.contradictions.map((c) => (
          <li key={c} className="hint">
            {c}
          </li>
        ))}
      </ul>
    </>
  );
}

async function IncidentDiagnosticBlock({
  view,
  organizationId,
  siteId,
  userId,
}: {
  view: IncidentDiagnosticView;
  organizationId: string;
  siteId: string;
  userId: string;
}) {
  const inc = view.incident;
  const assisted = computeAssistedHypotheses(view);
  const timeline = await getIncidentUnifiedTimeline(
    userId,
    organizationId,
    siteId,
    inc.id,
  ).catch(() => ({ incidentId: inc.id, items: [] }));
  const notes = await listIncidentManualNotes(
    userId,
    organizationId,
    siteId,
    inc.id,
  ).catch(() => ({ items: [], hasMore: false, limit: 50 }));
  return (
    <div style={{ marginTop: "1rem" }}>
      <h3 style={{ fontSize: "1rem", marginBottom: "0.35rem" }}>
        Incidente {inc.status} · {inc.condition}
      </h3>
      <p className="hint">
        Início:{" "}
        {inc.startedAt
          ? inc.startedAt.toLocaleString("pt-BR", {
              timeZone: "America/Sao_Paulo",
            })
          : "—"}
      </p>

      <IncidentTimelinePanel
        timeline={timeline}
        organizationId={organizationId}
        siteId={siteId}
      />

      <IncidentManualNotesPanel
        organizationId={organizationId}
        siteId={siteId}
        incidentId={inc.id}
        notes={notes}
      />

      <ConfidenceSection view={view} />

      <h4 style={{ fontSize: "0.95rem" }}>{MICROCOPY_DIAG.observations}</h4>
      <ObservationList view={view} />

      <h4 style={{ fontSize: "0.95rem" }}>{MICROCOPY_DIAG.evidences}</h4>
      <EvidenceList
        items={view.evidence.evidences}
        empty={MICROCOPY_DIAG.emptyEvidence}
        truncated={view.evidence.evidenceTruncated}
      />

      <h4 style={{ fontSize: "0.95rem" }}>{MICROCOPY_DIAG.hypotheses}</h4>
      <EvidenceList
        items={view.evidence.hypotheses}
        empty={MICROCOPY_DIAG.emptyHypothesis}
        truncated={view.evidence.hypothesisTruncated}
      />

      <DiagnosticHypothesesPanel
        organizationId={organizationId}
        siteId={siteId}
        incidentId={inc.id}
        assisted={assisted}
      />

      <h4 style={{ fontSize: "0.95rem" }}>{MICROCOPY_DIAG.versionDeploy}</h4>
      <VersionDeploySection view={view} />

      <h4 style={{ fontSize: "0.95rem" }}>{MICROCOPY_DIAG.gaps}</h4>
      {view.gaps.length === 0 ? (
        <p className="hint">Nenhuma lacuna estrutural sinalizada.</p>
      ) : (
        <ul>
          {view.gaps.map((g) => (
            <li key={g} className="hint">
              {g}
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}

export async function DiagnosticPanel({
  organizationId,
  siteId,
  userId,
  incidents,
  observations,
  evidences,
  deploys,
  selectedIncidentId,
}: {
  organizationId: string;
  siteId: string;
  userId: string;
  incidents: SiteIncident[];
  observations: SiteObservation[];
  evidences: IncidentEvidence[];
  deploys: SiteVersionDeployContext[];
  selectedIncidentId?: string | null;
}) {
  const { selected, views } = await buildDiagnosticPanelForSite(
    userId,
    organizationId,
    incidents,
    observations,
    evidences,
    deploys,
    { selectedIncidentId },
  );

  return (
    <section
      className="form-panel"
      aria-label={MICROCOPY_DIAG.title}
      style={{ marginTop: "1rem" }}
    >
      <h2 style={{ fontSize: "1.1rem", marginTop: 0 }}>
        {MICROCOPY_DIAG.title}
      </h2>
      <p className="hint">{MICROCOPY_DIAG.hint}</p>
      <p className="hint" role="note">
        {MICROCOPY_DIAG.notDiagnosis}
      </p>

      {views.length === 0 ? (
        <p className="hint">{MICROCOPY_DIAG.noIncidents}</p>
      ) : (
        <>
          <p className="hint">{MICROCOPY_DIAG.selectIncident}</p>
          <ul className="actions" style={{ listStyle: "none", padding: 0 }}>
            {views.map((v) => (
              <li key={v.incident.id} style={{ marginBottom: "0.25rem" }}>
                <Link
                  className="btn btn-secondary"
                  href={`/org/${organizationId}/sites/${siteId}?diagIncident=${v.incident.id}`}
                >
                  {v.incident.status} ·{" "}
                  {v.incident.startedAt
                    ? v.incident.startedAt.toLocaleString("pt-BR", {
                        timeZone: "America/Sao_Paulo",
                      })
                    : "sem horário"}
                  {selected?.incident.id === v.incident.id ? " ←" : ""}
                </Link>
              </li>
            ))}
          </ul>
          {selected ? (
            <IncidentDiagnosticBlock
              view={selected}
              organizationId={organizationId}
              siteId={siteId}
              userId={userId}
            />
          ) : null}
        </>
      )}
    </section>
  );
}
