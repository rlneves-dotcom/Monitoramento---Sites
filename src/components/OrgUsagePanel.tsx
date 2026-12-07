import type { OrgUsageView } from "@/lib/usage";
import { MICROCOPY_USAGE } from "@/lib/usage";

export function OrgUsagePanel({ view }: { view: OrgUsageView }) {
  return (
    <section
      className="form-panel"
      aria-label={MICROCOPY_USAGE.title}
      style={{ marginTop: "1.5rem" }}
    >
      <h2 style={{ fontSize: "1.1rem", marginTop: 0 }}>
        {MICROCOPY_USAGE.title}
      </h2>
      <p className="hint" role="note">
        {MICROCOPY_USAGE.hint}
      </p>
      <p className="hint">{MICROCOPY_USAGE.investigationUnit}</p>

      <p>
        <strong>{MICROCOPY_USAGE.period}:</strong> {view.period.label}
      </p>
      <p>
        <strong>{MICROCOPY_USAGE.sites}:</strong> {view.activeCount} /{" "}
        {view.maxSites}
        {view.overLimit
          ? " (excedente — criação/reativação bloqueadas pelas regras vigentes)"
          : view.atLimit
            ? " (no limite)"
            : ""}
      </p>
      <p>
        <strong>{MICROCOPY_USAGE.investigations}:</strong>{" "}
        {view.investigationCount} / {view.maxInvestigationsPerMonth}
        {view.investigationsAtOrOverLimit ? " (franquia atingida/ultrapassada)" : ""}
      </p>

      {view.investigationsAtOrOverLimit ? (
        <div className="alert alert-warning" role="status">
          {MICROCOPY_USAGE.atInvestigationLimit}
        </div>
      ) : null}
    </section>
  );
}
