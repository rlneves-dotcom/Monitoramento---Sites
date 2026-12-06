import type {
  LocalProbeSchedule,
  LocalScheduleTaskSignal,
} from "@prisma/client";
import {
  MICROCOPY_SCHEDULE_HISTORY,
  type ScheduleHistorySnapshot,
  formatHistoryInstant,
  historyStatusLabel,
} from "@/lib/schedule-task-history";
import { evaluateScheduleHistoryAction } from "@/lib/schedule-task-history-actions";

export function ScheduleTaskHistoryPanel({
  organizationId,
  siteId,
  live,
  signals,
  schedule,
}: {
  organizationId: string;
  siteId: string;
  live: ScheduleHistorySnapshot | null;
  signals: LocalScheduleTaskSignal[];
  schedule: LocalProbeSchedule | null;
}) {
  if (!schedule) return null;

  return (
    <section
      className="form-panel"
      aria-label={MICROCOPY_SCHEDULE_HISTORY.title}
      style={{ marginTop: "1rem" }}
    >
      <h2 style={{ fontSize: "1.1rem", marginTop: 0 }}>
        {MICROCOPY_SCHEDULE_HISTORY.title}
      </h2>
      <p className="hint">{MICROCOPY_SCHEDULE_HISTORY.hint}</p>
      <p className="hint" role="note">
        {MICROCOPY_SCHEDULE_HISTORY.noIncident}
      </p>
      {live ? (
        <>
          <p>
            <strong>{MICROCOPY_SCHEDULE_HISTORY.status}:</strong>{" "}
            <span className="health-pill health-muted">
              {historyStatusLabel(live.result)}
            </span>{" "}
            <span className="hint">({live.reason})</span>
          </p>
          <p>
            <strong>{MICROCOPY_SCHEDULE_HISTORY.expected}:</strong>{" "}
            {formatHistoryInstant(live.expectedAt)} (
            {MICROCOPY_SCHEDULE_HISTORY.tz})
          </p>
          <p>
            <strong>{MICROCOPY_SCHEDULE_HISTORY.lastExecution}:</strong>{" "}
            {formatHistoryInstant(live.observedAt)} (
            {MICROCOPY_SCHEDULE_HISTORY.tz})
          </p>
        </>
      ) : (
        <p className="hint">Agenda pausada — sem condição de prazo ativa.</p>
      )}
      <div className="actions" style={{ marginTop: "0.75rem" }}>
        <form
          action={evaluateScheduleHistoryAction.bind(
            null,
            organizationId,
            siteId,
          )}
        >
          <button type="submit" className="btn btn-secondary">
            {MICROCOPY_SCHEDULE_HISTORY.evaluate}
          </button>
        </form>
      </div>
      {signals.length > 0 ? (
        <div style={{ marginTop: "1rem" }}>
          <h3 style={{ fontSize: "1rem" }}>
            {MICROCOPY_SCHEDULE_HISTORY.recent}
          </h3>
          <ul style={{ paddingLeft: "1.2rem", margin: 0 }}>
            {signals.slice(0, 8).map((s) => (
              <li key={s.id} className="hint">
                {historyStatusLabel(s.result)} · esperado{" "}
                {formatHistoryInstant(s.expectedAt)} · obs{" "}
                {formatHistoryInstant(s.observedAt)} · {s.reason}
              </li>
            ))}
          </ul>
        </div>
      ) : null}
    </section>
  );
}
