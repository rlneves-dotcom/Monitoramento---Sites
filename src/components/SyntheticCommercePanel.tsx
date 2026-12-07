import type { SyntheticCommerceStepResult } from "@prisma/client";
import {
  LABEL_MAX_CHARS,
  MICROCOPY_COMMERCE,
  type JourneyWithSteps,
  stepResultLabel,
} from "@/lib/synthetic-commerce";
import {
  addStepAction,
  createJourneyAction,
  evaluateJourneyAction,
} from "@/lib/synthetic-commerce-actions";

export function SyntheticCommercePanel({
  organizationId,
  siteId,
  journeys,
  results,
}: {
  organizationId: string;
  siteId: string;
  journeys: JourneyWithSteps[];
  results: SyntheticCommerceStepResult[];
}) {
  return (
    <section
      className="form-panel"
      aria-label={MICROCOPY_COMMERCE.title}
      style={{ marginTop: "1rem" }}
    >
      <h2 style={{ fontSize: "1.1rem", marginTop: 0 }}>
        {MICROCOPY_COMMERCE.title}
      </h2>
      <p className="hint">{MICROCOPY_COMMERCE.hint}</p>
      <p className="hint" role="note">
        {MICROCOPY_COMMERCE.simulation}
      </p>

      <form
        action={createJourneyAction.bind(null, organizationId, siteId)}
        style={{ marginBottom: "1rem" }}
      >
        <label>
          {MICROCOPY_COMMERCE.journeyLabel}
          <input
            name="label"
            type="text"
            required
            maxLength={LABEL_MAX_CHARS}
            style={{ display: "block", width: "100%", marginTop: "0.35rem" }}
          />
        </label>
        <button type="submit" className="btn" style={{ marginTop: "0.5rem" }}>
          {MICROCOPY_COMMERCE.createJourney}
        </button>
      </form>

      {journeys.length === 0 ? (
        <p className="hint">Nenhuma jornada sintética neste site.</p>
      ) : (
        journeys.map((j) => (
          <div key={j.id} style={{ marginTop: "1rem" }}>
            <h3 style={{ fontSize: "1rem", marginBottom: "0.35rem" }}>
              {j.label}
            </h3>
            {j.steps.length === 0 ? (
              <p className="hint">Sem etapas — adicione ao menos uma.</p>
            ) : (
              <ul className="timeline">
                {j.steps.map((s) => (
                  <li key={s.id}>
                    <strong>
                      #{s.stepOrder} {s.label}
                    </strong>{" "}
                    · esperado: {s.expectedValue}
                  </li>
                ))}
              </ul>
            )}

            <form
              action={addStepAction.bind(null, organizationId, siteId, j.id)}
              style={{ marginTop: "0.5rem" }}
            >
              <label>
                {MICROCOPY_COMMERCE.stepLabel}
                <input
                  name="label"
                  type="text"
                  required
                  maxLength={LABEL_MAX_CHARS}
                  style={{
                    display: "block",
                    width: "100%",
                    marginTop: "0.35rem",
                  }}
                />
              </label>
              <label>
                {MICROCOPY_COMMERCE.expected}
                <input
                  name="expectedValue"
                  type="text"
                  required
                  maxLength={LABEL_MAX_CHARS}
                  style={{
                    display: "block",
                    width: "100%",
                    marginTop: "0.35rem",
                  }}
                />
              </label>
              <button
                type="submit"
                className="btn btn-secondary"
                style={{ marginTop: "0.5rem" }}
              >
                {MICROCOPY_COMMERCE.addStep}
              </button>
            </form>

            {j.steps.length > 0 ? (
              <form
                action={evaluateJourneyAction.bind(
                  null,
                  organizationId,
                  siteId,
                  j.id,
                )}
                style={{ marginTop: "0.75rem" }}
              >
                {j.steps.map((s) => (
                  <label key={s.id} style={{ display: "block", marginTop: "0.35rem" }}>
                    {MICROCOPY_COMMERCE.observed} — {s.label}
                    <input
                      name={`observed_${s.id}`}
                      type="text"
                      maxLength={LABEL_MAX_CHARS}
                      style={{
                        display: "block",
                        width: "100%",
                        marginTop: "0.25rem",
                      }}
                    />
                  </label>
                ))}
                <button
                  type="submit"
                  className="btn"
                  style={{ marginTop: "0.5rem" }}
                >
                  {MICROCOPY_COMMERCE.evaluate}
                </button>
              </form>
            ) : null}
          </div>
        ))
      )}

      {results.length > 0 ? (
        <div style={{ marginTop: "1rem" }}>
          <h3 style={{ fontSize: "1rem" }}>{MICROCOPY_COMMERCE.results}</h3>
          <ul className="timeline">
            {results.slice(0, 12).map((r) => (
              <li key={r.id}>
                {stepResultLabel(r.result)} · jornada {stepResultLabel(r.journeyResult)} ·
                step {r.stepId.slice(0, 8)} · {r.reason}
                {r.observed != null ? ` · obs=${r.observed}` : " · obs=∅"}
              </li>
            ))}
          </ul>
        </div>
      ) : null}
    </section>
  );
}
