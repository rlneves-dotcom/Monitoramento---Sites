import {
  MICROCOPY_ALERTS,
  alertPrefKeyLabel,
  formatAlertPrefBool,
  formatAlertPrefHistoryAt,
  type AlertPreferenceHistoryView,
} from "@/lib/alerts";

export function AlertPreferenceHistoryPanel({
  history,
}: {
  history: AlertPreferenceHistoryView;
}) {
  return (
    <section
      aria-label={MICROCOPY_ALERTS.prefsHistoryTitle}
      style={{ marginTop: "1.25rem" }}
    >
      <h3 style={{ fontSize: "1rem", marginTop: 0 }}>
        {MICROCOPY_ALERTS.prefsHistoryTitle}
      </h3>
      <p className="hint" role="note">
        {MICROCOPY_ALERTS.prefsHistoryHint}
      </p>
      {history.items.length === 0 ? (
        <p className="hint">{MICROCOPY_ALERTS.prefsHistoryEmpty}</p>
      ) : (
        <ul className="timeline">
          {history.items.map((entry) => (
            <li key={entry.id}>
              <strong>{alertPrefKeyLabel(entry.preferenceKey)}</strong>
              {entry.siteName || entry.siteId ? (
                <span className="hint">
                  {" "}
                  · {entry.siteName ?? entry.siteId}
                </span>
              ) : null}
              <span className="hint">
                {" "}
                · {formatAlertPrefHistoryAt(entry.createdAt)} ·{" "}
                {formatAlertPrefBool(entry.previousValue)} →{" "}
                {formatAlertPrefBool(entry.newValue)}
              </span>
            </li>
          ))}
        </ul>
      )}
      {history.hasMore ? (
        <p className="hint">{MICROCOPY_ALERTS.prefsHistoryMore}</p>
      ) : null}
    </section>
  );
}
