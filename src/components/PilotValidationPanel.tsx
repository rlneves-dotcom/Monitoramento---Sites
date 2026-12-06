"use client";

import { useState } from "react";
import {
  MICROCOPY_PILOT,
  type PilotCheckState,
  type PilotValidationView,
} from "@/lib/pilot-validation";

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

type Verdict = "" | "continue" | "adjust" | "stop";

export function PilotValidationPanel({
  view,
}: {
  view: PilotValidationView;
}) {
  const [verdict, setVerdict] = useState<Verdict>("");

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

      <fieldset style={{ border: 0, padding: 0, marginTop: "1rem" }}>
        <legend className="hint">{MICROCOPY_PILOT.verdictLabel}</legend>
        <p className="hint" role="status">
          {verdict === ""
            ? MICROCOPY_PILOT.verdictNone
            : verdict === "continue"
              ? MICROCOPY_PILOT.verdictContinue
              : verdict === "adjust"
                ? MICROCOPY_PILOT.verdictAdjust
                : MICROCOPY_PILOT.verdictStop}
        </p>
        <div className="actions" style={{ flexWrap: "wrap", gap: "0.5rem" }}>
          <button
            type="button"
            className="btn btn-secondary"
            onClick={() => setVerdict("continue")}
          >
            {MICROCOPY_PILOT.verdictContinue}
          </button>
          <button
            type="button"
            className="btn btn-secondary"
            onClick={() => setVerdict("adjust")}
          >
            {MICROCOPY_PILOT.verdictAdjust}
          </button>
          <button
            type="button"
            className="btn btn-secondary"
            onClick={() => setVerdict("stop")}
          >
            {MICROCOPY_PILOT.verdictStop}
          </button>
        </div>
      </fieldset>
    </section>
  );
}
