import {
  MICROCOPY_PILOT,
  PILOT_VERDICT,
  formatPilotVerdictAt,
  labelPilotVerdict,
  type PilotCheckState,
  type PilotValidationView,
} from "@/lib/pilot-validation";
import { recordPilotHumanVerdictAction } from "@/lib/pilot-validation-actions";

function stateLabel(state: PilotCheckState): string {
  switch (state) {
    case "BLOQUEADO":
      return MICROCOPY_PILOT.stateBlocked;
    case "INDISPONIVEL":
      return MICROCOPY_PILOT.stateUnavailable;
    case "PENDENTE":
      return MICROCOPY_PILOT.statePending;
    case "OK":
      return MICROCOPY_PILOT.stateOk;
  }
}

function stateTone(state: PilotCheckState): string {
  switch (state) {
    case "OK":
      return "health-ok";
    case "BLOQUEADO":
      return "health-bad";
    case "PENDENTE":
      return "health-warn";
    default:
      return "health-muted";
  }
}

export function PilotValidationPanel({
  view,
}: {
  view: PilotValidationView;
}) {
  const recordAction = recordPilotHumanVerdictAction.bind(
    null,
    view.organizationId,
    view.siteId,
  );

  return (
    <section
      className="form-panel"
      aria-label={MICROCOPY_PILOT.title}
      style={{ marginTop: "1.5rem" }}
    >
      <h2 style={{ fontSize: "1.1rem", marginTop: 0 }}>
        {MICROCOPY_PILOT.title}
      </h2>
      <p className="hint" role="note">
        {MICROCOPY_PILOT.support}
      </p>

      <ul className="timeline">
        {view.items.map((item) => (
          <li key={item.id}>
            <strong>{item.label}</strong>{" "}
            <span className={`health-pill ${stateTone(item.state)}`}>
              {stateLabel(item.state)}
            </span>
          </li>
        ))}
      </ul>

      {view.canRecord ? (
        <form action={recordAction} style={{ marginTop: "1rem" }}>
          <fieldset style={{ border: 0, padding: 0 }}>
            <legend className="hint">{MICROCOPY_PILOT.verdictLabel}</legend>
            <div className="actions" style={{ flexWrap: "wrap", gap: "0.5rem" }}>
              <label className="btn btn-secondary">
                <input
                  type="radio"
                  name="verdict"
                  value={PILOT_VERDICT.CONTINUE}
                  required
                  style={{ marginRight: "0.35rem" }}
                />
                {MICROCOPY_PILOT.verdictContinue}
              </label>
              <label className="btn btn-secondary">
                <input
                  type="radio"
                  name="verdict"
                  value={PILOT_VERDICT.ADJUST}
                  style={{ marginRight: "0.35rem" }}
                />
                {MICROCOPY_PILOT.verdictAdjust}
              </label>
              <label className="btn btn-secondary">
                <input
                  type="radio"
                  name="verdict"
                  value={PILOT_VERDICT.STOP}
                  style={{ marginRight: "0.35rem" }}
                />
                {MICROCOPY_PILOT.verdictStop}
              </label>
            </div>
            <label
              className="hint"
              htmlFor="pilot-verdict-note"
              style={{ display: "block", marginTop: "0.75rem" }}
            >
              {MICROCOPY_PILOT.noteLabel}
            </label>
            <textarea
              id="pilot-verdict-note"
              name="note"
              rows={2}
              maxLength={500}
              className="input"
              style={{ width: "100%", marginTop: "0.25rem" }}
              placeholder={MICROCOPY_PILOT.noteHint}
            />
            <p className="hint" role="note">
              {MICROCOPY_PILOT.noteHint}
            </p>
            <div className="actions" style={{ marginTop: "0.75rem" }}>
              <button type="submit" className="btn btn-primary">
                {MICROCOPY_PILOT.submit}
              </button>
            </div>
          </fieldset>
        </form>
      ) : (
        <p className="hint" style={{ marginTop: "1rem" }} role="note">
          {MICROCOPY_PILOT.adminOnly}
        </p>
      )}

      <div style={{ marginTop: "1.25rem" }}>
        <h3 style={{ fontSize: "1rem", marginTop: 0 }}>
          {MICROCOPY_PILOT.historyTitle}
        </h3>
        {view.verdicts.items.length === 0 ? (
          <p className="hint">{MICROCOPY_PILOT.historyEmpty}</p>
        ) : (
          <ul className="timeline">
            {view.verdicts.items.map((entry) => (
              <li key={entry.id}>
                <strong>{labelPilotVerdict(entry.verdict)}</strong>
                <span className="hint">
                  {" "}
                  · {formatPilotVerdictAt(entry.createdAt)}
                  {entry.authorEmail ? ` · ${entry.authorEmail}` : ""}
                </span>
                {entry.note ? (
                  <p className="hint" style={{ margin: "0.25rem 0 0" }}>
                    {entry.note}
                  </p>
                ) : null}
              </li>
            ))}
          </ul>
        )}
        {view.verdicts.hasMore ? (
          <p className="hint">{MICROCOPY_PILOT.historyMore}</p>
        ) : null}
      </div>
    </section>
  );
}
