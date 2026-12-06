"use client";

import { useState } from "react";
import { acceptAssistedHypothesisAction } from "@/lib/incident-evidence-actions";
import {
  canAcceptHypothesis,
  MICROCOPY_HYPOTHESES,
  type AssistedHypothesesResult,
  type HypothesisSuggestion,
} from "@/lib/diagnostic-hypotheses";
import { confidenceLevelLabel } from "@/lib/diagnostic-confidence";

function SuggestionCard({
  suggestion,
  organizationId,
  siteId,
  incidentId,
  confidenceAvailable,
  dismissed,
  onDismiss,
}: {
  suggestion: HypothesisSuggestion;
  organizationId: string;
  siteId: string;
  incidentId: string;
  confidenceAvailable: boolean;
  dismissed: boolean;
  onDismiss: () => void;
}) {
  const acceptOk = canAcceptHypothesis(suggestion, confidenceAvailable);

  return (
    <li style={{ marginBottom: "0.85rem" }}>
      <strong>{suggestion.title}</strong>{" "}
      <span className="hint">
        (
        {suggestion.alreadyAccepted
          ? MICROCOPY_HYPOTHESES.accepted
          : dismissed
            ? MICROCOPY_HYPOTHESES.dismissed
            : suggestion.status === "AVAILABLE"
              ? MICROCOPY_HYPOTHESES.available
              : MICROCOPY_HYPOTHESES.insufficient}
        )
      </span>

      <p className="hint">{MICROCOPY_HYPOTHESES.support}</p>
      {suggestion.supportSignals.length === 0 ? (
        <p className="hint">—</p>
      ) : (
        <ul>
          {suggestion.supportSignals.map((s) => (
            <li key={s} className="hint">
              {s}
            </li>
          ))}
        </ul>
      )}

      {suggestion.missingSignals.length > 0 ? (
        <>
          <p className="hint">{MICROCOPY_HYPOTHESES.missing}</p>
          <ul>
            {suggestion.missingSignals.map((s) => (
              <li key={s} className="hint">
                {s}
              </li>
            ))}
          </ul>
        </>
      ) : null}

      <p className="hint">
        {MICROCOPY_HYPOTHESES.humanCheck}: {suggestion.humanCheck}
      </p>

      {!suggestion.alreadyAccepted && !dismissed ? (
        <div className="actions" style={{ gap: "0.5rem", flexWrap: "wrap" }}>
          {acceptOk ? (
            <form
              action={acceptAssistedHypothesisAction.bind(
                null,
                organizationId,
                siteId,
                incidentId,
              )}
            >
              <input
                type="hidden"
                name="templateId"
                value={suggestion.templateId}
              />
              <input
                type="hidden"
                name="acceptKey"
                value={suggestion.acceptKey}
              />
              <button type="submit" className="btn btn-secondary">
                {MICROCOPY_HYPOTHESES.accept}
              </button>
            </form>
          ) : (
            <p className="hint" role="note">
              {MICROCOPY_HYPOTHESES.cannotAccept}
              {!confidenceAvailable
                ? ` — ${MICROCOPY_HYPOTHESES.confidenceUnavailable}`
                : ""}
            </p>
          )}
          <button
            type="button"
            className="btn btn-secondary"
            onClick={onDismiss}
          >
            {MICROCOPY_HYPOTHESES.dismiss}
          </button>
        </div>
      ) : null}
    </li>
  );
}

export function DiagnosticHypothesesPanel({
  organizationId,
  siteId,
  incidentId,
  assisted,
}: {
  organizationId: string;
  siteId: string;
  incidentId: string;
  assisted: AssistedHypothesesResult;
}) {
  const [dismissed, setDismissed] = useState<Record<string, true>>({});

  return (
    <section aria-label={MICROCOPY_HYPOTHESES.title} style={{ marginTop: "0.75rem" }}>
      <h4 style={{ fontSize: "0.95rem" }}>{MICROCOPY_HYPOTHESES.title}</h4>
      <p className="hint">{MICROCOPY_HYPOTHESES.hint}</p>
      <p className="hint" role="note">
        {MICROCOPY_HYPOTHESES.notCause}
      </p>

      <p className="hint">
        <strong>{MICROCOPY_HYPOTHESES.confidence}:</strong>{" "}
        {assisted.confidenceAvailable && assisted.confidenceLevel
          ? confidenceLevelLabel(assisted.confidenceLevel)
          : MICROCOPY_HYPOTHESES.confidenceUnavailable}
      </p>

      <p className="hint">
        <strong>{MICROCOPY_HYPOTHESES.observationsLabel}</strong> ·{" "}
        <strong>{MICROCOPY_HYPOTHESES.hypothesesLabel}</strong> ·{" "}
        <strong>{MICROCOPY_HYPOTHESES.confirmedCauseLabel}</strong>
      </p>
      <p className="hint" role="note">
        {MICROCOPY_HYPOTHESES.noConfirmedCause}
      </p>

      {assisted.suggestions.length === 0 ? (
        <p className="hint">{MICROCOPY_HYPOTHESES.empty}</p>
      ) : (
        <ul className="timeline">
          {assisted.suggestions.map((s) => (
            <SuggestionCard
              key={s.acceptKey}
              suggestion={s}
              organizationId={organizationId}
              siteId={siteId}
              incidentId={incidentId}
              confidenceAvailable={assisted.confidenceAvailable}
              dismissed={Boolean(dismissed[s.acceptKey])}
              onDismiss={() =>
                setDismissed((prev) => ({ ...prev, [s.acceptKey]: true }))
              }
            />
          ))}
        </ul>
      )}
    </section>
  );
}
