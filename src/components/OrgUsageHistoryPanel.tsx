import type { OrgUsageHistoryView } from "@/lib/usage";
import { MICROCOPY_USAGE } from "@/lib/usage";

export function OrgUsageHistoryPanel({
  view,
}: {
  view: OrgUsageHistoryView;
}) {
  return (
    <section
      className="form-panel"
      aria-label={MICROCOPY_USAGE.historyTitle}
      style={{ marginTop: "1.5rem" }}
    >
      <h2 style={{ fontSize: "1.1rem", marginTop: 0 }}>
        {MICROCOPY_USAGE.historyTitle}
      </h2>
      <p className="hint" role="note">
        {MICROCOPY_USAGE.historyHint}
      </p>
      <p className="hint">{MICROCOPY_USAGE.historyMonthsNote}</p>
      <p className="hint">{MICROCOPY_USAGE.investigationUnit}</p>

      <ul className="timeline">
        {view.months.map((row) => (
          <li key={`${row.period.year}-${row.period.month}`}>
            <strong>{row.period.label}</strong>
            {" · "}
            {row.status === "UNAVAILABLE" || row.investigationCount == null ? (
              <span className="health-pill health-muted">
                {MICROCOPY_USAGE.historyUnavailable}
              </span>
            ) : (
              <>
                {MICROCOPY_USAGE.investigations}:{" "}
                {row.investigationCount === 0
                  ? MICROCOPY_USAGE.historyZero
                  : row.investigationCount}
              </>
            )}
          </li>
        ))}
      </ul>
    </section>
  );
}
