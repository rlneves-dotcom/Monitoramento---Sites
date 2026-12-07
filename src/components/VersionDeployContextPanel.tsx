import type { SiteIncident, SiteVersionDeployContext } from "@prisma/client";
import {
  ALLOWED_DEPLOY_TIMEZONES,
  MICROCOPY_VERSION_DEPLOY,
  NOTES_MAX,
  VERSION_LABEL_MAX,
  selectNearbyDeploysForIncident,
} from "@/lib/version-deploy-context";
import {
  addVersionDeployContextAction,
  removeVersionDeployContextAction,
} from "@/lib/version-deploy-context-actions";

export function VersionDeployContextPanel({
  organizationId,
  siteId,
  records,
  incidents,
}: {
  organizationId: string;
  siteId: string;
  records: SiteVersionDeployContext[];
  incidents: SiteIncident[];
}) {
  return (
    <section
      className="form-panel"
      aria-label={MICROCOPY_VERSION_DEPLOY.title}
      style={{ marginTop: "1rem" }}
    >
      <h2 style={{ fontSize: "1.1rem", marginTop: 0 }}>
        {MICROCOPY_VERSION_DEPLOY.title}
      </h2>
      <p className="hint">{MICROCOPY_VERSION_DEPLOY.hint}</p>

      {records.length === 0 ? (
        <p className="hint">{MICROCOPY_VERSION_DEPLOY.empty}</p>
      ) : (
        <ul className="timeline">
          {records.map((r) => (
            <li key={r.id}>
              <strong>{r.versionLabel}</strong> · {r.source} ·{" "}
              {r.deployedAt.toLocaleString("pt-BR", {
                timeZone: r.deployedAtTimezone || "UTC",
              })}{" "}
              ({r.deployedAtTimezone})
              {r.notes ? <p className="hint">{r.notes}</p> : null}
              <form
                action={removeVersionDeployContextAction.bind(
                  null,
                  organizationId,
                  siteId,
                  r.id,
                )}
                style={{ marginTop: "0.35rem" }}
              >
                <button type="submit" className="btn btn-secondary">
                  {MICROCOPY_VERSION_DEPLOY.remove}
                </button>
              </form>
            </li>
          ))}
        </ul>
      )}

      <form
        action={addVersionDeployContextAction.bind(
          null,
          organizationId,
          siteId,
        )}
        style={{ marginTop: "0.75rem" }}
      >
        <label>
          {MICROCOPY_VERSION_DEPLOY.version}
          <input
            name="versionLabel"
            type="text"
            required
            maxLength={VERSION_LABEL_MAX}
            style={{
              display: "block",
              width: "100%",
              marginTop: "0.35rem",
            }}
          />
        </label>
        <label>
          {MICROCOPY_VERSION_DEPLOY.notes}
          <textarea
            name="notes"
            maxLength={NOTES_MAX}
            rows={2}
            style={{
              display: "block",
              width: "100%",
              marginTop: "0.35rem",
            }}
          />
        </label>
        <label>
          {MICROCOPY_VERSION_DEPLOY.deployedAt}
          <input
            name="deployedAtLocal"
            type="datetime-local"
            required
            style={{
              display: "block",
              width: "100%",
              marginTop: "0.35rem",
            }}
          />
        </label>
        <label>
          {MICROCOPY_VERSION_DEPLOY.timezone}
          <select
            name="timezone"
            defaultValue="America/Sao_Paulo"
            required
            style={{
              display: "block",
              width: "100%",
              marginTop: "0.35rem",
            }}
          >
            {ALLOWED_DEPLOY_TIMEZONES.map((tz) => (
              <option key={tz} value={tz}>
                {tz}
              </option>
            ))}
          </select>
        </label>
        <p className="hint" style={{ marginTop: "0.5rem" }}>
          {MICROCOPY_VERSION_DEPLOY.source}:{" "}
          {MICROCOPY_VERSION_DEPLOY.sourceManual}
        </p>
        <button type="submit" className="btn" style={{ marginTop: "0.5rem" }}>
          {MICROCOPY_VERSION_DEPLOY.add}
        </button>
      </form>

      {incidents.length > 0 ? (
        <div style={{ marginTop: "1.25rem" }}>
          <h3 style={{ fontSize: "1rem", marginBottom: "0.35rem" }}>
            {MICROCOPY_VERSION_DEPLOY.nearbyTitle}
          </h3>
          {incidents.map((inc) => {
            const nearby = selectNearbyDeploysForIncident(inc, records);
            return (
              <div key={inc.id} style={{ marginTop: "0.75rem" }}>
                <p className="hint">
                  Incidente {inc.status} · início{" "}
                  {inc.startedAt
                    ? inc.startedAt.toLocaleString("pt-BR", {
                        timeZone: "America/Sao_Paulo",
                      })
                    : "—"}
                </p>
                {nearby.status === "NO_INCIDENT_TIME" ? (
                  <p className="hint">
                    {MICROCOPY_VERSION_DEPLOY.incidentNoTime}
                  </p>
                ) : nearby.status === "EMPTY" ? (
                  <p className="hint">{MICROCOPY_VERSION_DEPLOY.nearbyEmpty}</p>
                ) : (
                  <>
                    <p className="hint" role="note">
                      {MICROCOPY_VERSION_DEPLOY.nearbyHint}
                    </p>
                    <ul className="timeline">
                      {nearby.items.map(({ record: r }) => (
                        <li key={`${inc.id}-${r.id}`}>
                          <strong>{r.versionLabel}</strong> ·{" "}
                          {r.deployedAt.toLocaleString("pt-BR", {
                            timeZone: r.deployedAtTimezone || "UTC",
                          })}{" "}
                          ({r.deployedAtTimezone})
                        </li>
                      ))}
                    </ul>
                  </>
                )}
              </div>
            );
          })}
        </div>
      ) : null}
    </section>
  );
}
