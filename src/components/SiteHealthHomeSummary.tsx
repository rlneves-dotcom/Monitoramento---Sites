import type { SiteHealthHomeRow } from "@/lib/health-home-summary";
import { MICROCOPY_HEALTH_HOME } from "@/lib/health-home-summary";
import { classificationTone } from "@/lib/health";

function formatWhen(d: Date): string {
  return d.toLocaleString("pt-BR", { timeZone: "America/Sao_Paulo" });
}

export function SiteHealthHomeSummary({ row }: { row: SiteHealthHomeRow }) {
  const tone = row.classificationCode
    ? classificationTone(row.classificationCode)
    : "muted";

  return (
    <div className="health-home-summary" role="group" aria-label={MICROCOPY_HEALTH_HOME.title}>
      <p className={`health-pill health-${tone}`} role="status">
        <strong>{MICROCOPY_HEALTH_HOME.classification}:</strong>{" "}
        {row.classificationLabel ?? "—"}
        {!row.eligible ? " · não elegível a novas verificações" : ""}
      </p>

      <p className="hint" role="status">
        <strong>{MICROCOPY_HEALTH_HOME.freshness}:</strong> {row.freshness.label}
        {row.freshness.lastObservedAt ? (
          <>
            {" "}
            · {MICROCOPY_HEALTH_HOME.lastAt}:{" "}
            {formatWhen(row.freshness.lastObservedAt)}
          </>
        ) : null}
      </p>

      {row.freshness.kind !== "RECENT" ? (
        <p className="hint" role="note">
          {MICROCOPY_HEALTH_HOME.gapNotStatus}
        </p>
      ) : null}

      {row.openIncident ? (
        <p className="hint" role="status">
          <strong>{MICROCOPY_HEALTH_HOME.openIncident}:</strong>{" "}
          {row.openIncident.status} · início{" "}
          {formatWhen(row.openIncident.startedAt)}
        </p>
      ) : null}

      {row.sourceSignals.length > 0 ? (
        <ul className="hint" style={{ margin: "0.25rem 0", paddingLeft: "1.1rem" }}>
          {row.sourceSignals.map((s) => (
            <li key={`${s.source}-${s.observedAt.toISOString()}`}>
              {MICROCOPY_HEALTH_HOME.source} {s.source}: {s.classification} ·{" "}
              {formatWhen(s.observedAt)}
            </li>
          ))}
        </ul>
      ) : null}

      {row.divergences.length > 0 ? (
        <div role="status">
          <p className="hint">
            <strong>{MICROCOPY_HEALTH_HOME.divergence}</strong>
          </p>
          <ul style={{ margin: "0.25rem 0", paddingLeft: "1.1rem" }}>
            {row.divergences.map((d) => (
              <li key={d.kind} className="hint">
                {d.label}
                <ul>
                  {d.details.map((line) => (
                    <li key={line}>{line}</li>
                  ))}
                </ul>
              </li>
            ))}
          </ul>
        </div>
      ) : (
        <p className="hint">{MICROCOPY_HEALTH_HOME.noDivergence}</p>
      )}
    </div>
  );
}
