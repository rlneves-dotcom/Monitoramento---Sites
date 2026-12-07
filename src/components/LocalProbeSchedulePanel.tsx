import type { LocalProbeSchedule } from "@prisma/client";
import {
  MICROCOPY_SCHEDULE,
  SCHEDULE_STATUS,
  formatScheduleInstant,
} from "@/lib/local-probe-schedule";
import {
  enableLocalProbeScheduleAction,
  pauseLocalProbeScheduleAction,
  tickLocalProbeScheduleAction,
} from "@/lib/local-probe-schedule-actions";

export function LocalProbeSchedulePanel({
  organizationId,
  siteId,
  schedule,
}: {
  organizationId: string;
  siteId: string;
  schedule: LocalProbeSchedule;
}) {
  const enabled = schedule.status === SCHEDULE_STATUS.ENABLED;

  return (
    <section
      className="form-panel"
      aria-label={MICROCOPY_SCHEDULE.title}
      style={{ marginTop: "1rem" }}
    >
      <h2 style={{ fontSize: "1.1rem", marginTop: 0 }}>
        {MICROCOPY_SCHEDULE.title}
      </h2>
      <p className="hint">{MICROCOPY_SCHEDULE.hint}</p>
      <p>
        <strong>Estado:</strong>{" "}
        <span className="health-pill health-muted">
          {enabled ? MICROCOPY_SCHEDULE.enabled : MICROCOPY_SCHEDULE.paused}
        </span>
      </p>
      <p>
        <strong>{MICROCOPY_SCHEDULE.last}:</strong>{" "}
        {formatScheduleInstant(schedule.lastObservedAt)} ({MICROCOPY_SCHEDULE.tz}
        )
      </p>
      <p>
        <strong>{MICROCOPY_SCHEDULE.next}:</strong>{" "}
        {enabled
          ? formatScheduleInstant(schedule.nextDueAt)
          : MICROCOPY_SCHEDULE.never}{" "}
        ({MICROCOPY_SCHEDULE.tz})
      </p>
      {schedule.lastErrorCode ? (
        <p className="hint" role="status">
          <strong>{MICROCOPY_SCHEDULE.error}:</strong> {schedule.lastErrorCode}
        </p>
      ) : null}
      <div className="actions" style={{ marginTop: "0.75rem" }}>
        {enabled ? (
          <form
            action={pauseLocalProbeScheduleAction.bind(
              null,
              organizationId,
              siteId,
            )}
          >
            <button type="submit" className="btn btn-secondary">
              {MICROCOPY_SCHEDULE.pause}
            </button>
          </form>
        ) : (
          <form
            action={enableLocalProbeScheduleAction.bind(
              null,
              organizationId,
              siteId,
            )}
          >
            <button type="submit" className="btn">
              {MICROCOPY_SCHEDULE.enable}
            </button>
          </form>
        )}
        {enabled ? (
          <form
            action={tickLocalProbeScheduleAction.bind(
              null,
              organizationId,
              siteId,
            )}
          >
            <button type="submit" className="btn btn-secondary">
              {MICROCOPY_SCHEDULE.tick}
            </button>
          </form>
        ) : null}
      </div>
    </section>
  );
}
