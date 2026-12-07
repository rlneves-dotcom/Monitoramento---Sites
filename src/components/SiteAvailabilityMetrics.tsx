import {
  METRICS_LATENCY_POINTS_CAP,
  MICROCOPY_METRICS,
  formatAvailabilityPercent,
  type SiteAvailabilityMetrics,
} from "@/lib/availability-metrics";
import {
  EXPERIENCE_TREND,
  MICROCOPY_EXPERIENCE,
  experienceTrendLabel,
  type ExperiencePerformanceView,
} from "@/lib/experience-performance";
import { OBS_SOURCE } from "@/lib/health";

function formatRange(start: Date, end: Date): string {
  const opts: Intl.DateTimeFormatOptions = {
    dateStyle: "short",
    timeStyle: "short",
    timeZone: "America/Sao_Paulo",
  };
  return `${start.toLocaleString("pt-BR", opts)} → ${end.toLocaleString("pt-BR", opts)} (America/Sao_Paulo)`;
}

export function SiteAvailabilityMetricsPanel({
  metrics,
  experience,
}: {
  metrics: SiteAvailabilityMetrics;
  experience?: ExperiencePerformanceView | null;
}) {
  return (
    <section className="form-panel" aria-label={MICROCOPY_METRICS.title}>
      <h2 style={{ fontSize: "1.1rem", marginTop: 0 }}>
        {MICROCOPY_METRICS.title}
      </h2>
      <p className="hint">{MICROCOPY_METRICS.noSla}</p>
      <p>
        <strong>{MICROCOPY_METRICS.interval}:</strong>{" "}
        {formatRange(metrics.windowStart, metrics.windowEnd)}
      </p>

      {metrics.bySource.map((src) => (
        <div key={src.source} style={{ marginTop: "1rem" }}>
          <h3 style={{ fontSize: "1rem", marginBottom: "0.35rem" }}>
            Origem {src.source}
          </h3>
          {src.windowState === "NO_DATA" ? (
            <p className="hint" role="status">
              {MICROCOPY_METRICS.emptyWindow}
            </p>
          ) : null}
          {src.windowState === "ONLY_INCONCLUSIVE" ? (
            <p className="hint" role="status">
              {MICROCOPY_METRICS.onlyInconclusive}
            </p>
          ) : null}
          <p>
            <strong>{MICROCOPY_METRICS.sample}:</strong> {src.totalCount} ·{" "}
            <strong>{MICROCOPY_METRICS.conclusive}:</strong> {src.conclusiveCount}{" "}
            · <strong>{MICROCOPY_METRICS.inconclusive}:</strong>{" "}
            {src.inconclusiveCount}
          </p>
          <p>
            <strong>{MICROCOPY_METRICS.availability}:</strong>{" "}
            {formatAvailabilityPercent(src.availabilityRatio)}
            {src.windowState === "HAS_METRICS"
              ? ` (produto: fora de manutenção; bruta ${formatAvailabilityPercent(src.availabilityRatioRaw)}; manutenção conclusivas=${src.maintenanceConclusiveCount})`
              : ""}
          </p>
          <p>
            <strong>{MICROCOPY_METRICS.latency}:</strong>{" "}
            {src.latencyMs.count === 0
              ? "—"
              : `min ${src.latencyMs.min} ${MICROCOPY_METRICS.unitMs} · méd ${src.latencyMs.avg} ${MICROCOPY_METRICS.unitMs} · máx ${src.latencyMs.max} ${MICROCOPY_METRICS.unitMs} (n=${src.latencyMs.count})`}
          </p>
          {src.source === OBS_SOURCE.LOCAL && experience ? (
            <div
              style={{ marginTop: "0.75rem" }}
              aria-label={MICROCOPY_EXPERIENCE.title}
            >
              <h4 style={{ fontSize: "0.95rem", margin: "0 0 0.35rem" }}>
                {MICROCOPY_EXPERIENCE.title}
              </h4>
              <p className="hint">{MICROCOPY_EXPERIENCE.hint}</p>
              <p>
                <strong>{MICROCOPY_EXPERIENCE.trend}:</strong>{" "}
                <span className="health-pill health-muted">
                  {experienceTrendLabel(experience.trend)}
                </span>
                {experience.trend === EXPERIENCE_TREND.INSUFFICIENT ? (
                  <span className="hint">
                    {" "}
                    (n={experience.sampleCount}; mín. {experience.minSamples})
                  </span>
                ) : experience.relativeChange != null ? (
                  <span className="hint">
                    {" "}
                    (Δ {(experience.relativeChange * 100).toFixed(1)}%)
                  </span>
                ) : null}
              </p>
              <p className="hint">
                <strong>{MICROCOPY_EXPERIENCE.source}:</strong>{" "}
                {experience.source} ·{" "}
                <strong>{MICROCOPY_EXPERIENCE.sample}:</strong>{" "}
                {experience.sampleCount} ·{" "}
                <strong>{MICROCOPY_EXPERIENCE.limits}:</strong> janela{" "}
                {experience.windowHours}h · teto {experience.pointsCap} pontos
                · mín. {experience.minSamples} · motivo {experience.reason}
              </p>
            </div>
          ) : null}
          {src.latencyHistory.length > 0 ? (
            <ol className="timeline">
              {src.latencyHistory
                .slice(0, METRICS_LATENCY_POINTS_CAP)
                .map((p, i) => (
                  <li key={`${src.source}-${p.observedAt.toISOString()}-${i}`}>
                    <time dateTime={p.observedAt.toISOString()}>
                      {p.observedAt.toLocaleString("pt-BR", {
                        timeZone: "America/Sao_Paulo",
                      })}
                    </time>
                    <span className="health-pill health-muted">
                      {p.durationMs} {MICROCOPY_METRICS.unitMs} · {p.source}
                    </span>
                  </li>
                ))}
            </ol>
          ) : null}
        </div>
      ))}
    </section>
  );
}
