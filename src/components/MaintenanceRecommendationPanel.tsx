import type {
  MaintenanceRecommendation,
  SiteIncident,
} from "@prisma/client";
import {
  MICROCOPY_REC,
  REC_CONFIDENCE,
  REC_IMPACT,
  REC_STATUS,
  canSubmitForReview,
  hasMinimumVerifiableSignal,
  parseFollowUpLog,
  parseRecConfidence,
  statusLabel,
} from "@/lib/maintenance-recommendation";
import {
  appendRecommendationFollowUpAction,
  closeMaintenanceRecommendationAction,
  createMaintenanceRecommendationAction,
  reviewMaintenanceRecommendationAction,
  startRecommendationFollowUpAction,
  submitRecommendationForReviewAction,
} from "@/lib/maintenance-recommendation-actions";

export function MaintenanceRecommendationPanel({
  organizationId,
  siteId,
  incidents,
  recommendations,
  canReview,
}: {
  organizationId: string;
  siteId: string;
  incidents: SiteIncident[];
  recommendations: MaintenanceRecommendation[];
  canReview: boolean;
}) {
  if (incidents.length === 0) return null;

  return (
    <section
      className="form-panel"
      aria-label={MICROCOPY_REC.title}
      style={{ marginTop: "1rem" }}
    >
      <h2 style={{ fontSize: "1.1rem", marginTop: 0 }}>{MICROCOPY_REC.title}</h2>
      <p className="hint">{MICROCOPY_REC.hint}</p>
      <p className="hint" role="note">
        {MICROCOPY_REC.approvalNote}
      </p>
      <p className="hint" role="note">
        {MICROCOPY_REC.followUpNote}
      </p>

      {recommendations.length === 0 ? (
        <p className="hint">{MICROCOPY_REC.empty}</p>
      ) : (
        <ul className="timeline">
          {recommendations.map((r) => (
            <RecommendationItem
              key={r.id}
              organizationId={organizationId}
              siteId={siteId}
              rec={r}
              canReview={canReview}
            />
          ))}
        </ul>
      )}

      <form
        action={createMaintenanceRecommendationAction.bind(
          null,
          organizationId,
          siteId,
        )}
        style={{ marginTop: "1rem" }}
      >
        <h3 style={{ fontSize: "1rem" }}>{MICROCOPY_REC.create}</h3>
        <label>
          Incidente (defeito)
          <select
            name="incidentId"
            required
            style={{ display: "block", width: "100%", marginTop: "0.35rem" }}
          >
            {incidents.map((inc) => (
              <option key={inc.id} value={inc.id}>
                {inc.status} ·{" "}
                {inc.startedAt.toLocaleString("pt-BR", {
                  timeZone: "America/Sao_Paulo",
                })}
              </option>
            ))}
          </select>
        </label>
        <Field name="title" label="Título" />
        <Field name="proposedAction" label="Ação proposta" textarea />
        <Field name="signalSource" label="Fonte do sinal" />
        <Field name="signalReference" label="Referência do sinal" />
        <label>
          Data da observação do sinal
          <input
            type="datetime-local"
            name="signalObservedAt"
            required
            style={{ display: "block", width: "100%", marginTop: "0.35rem" }}
          />
        </label>
        <Field
          name="signalJustification"
          label="Justificativa (sinal → ação)"
          textarea
        />
        <label>
          Confiança qualitativa
          <select
            name="confidence"
            defaultValue={REC_CONFIDENCE.MEDIA}
            style={{ display: "block", width: "100%", marginTop: "0.35rem" }}
          >
            <option value={REC_CONFIDENCE.BAIXA}>Baixa</option>
            <option value={REC_CONFIDENCE.MEDIA}>Média</option>
            <option value={REC_CONFIDENCE.ALTA}>Alta</option>
          </select>
        </label>
        <Field
          name="confidenceJustification"
          label="Justificativa da confiança"
          textarea
        />
        <label>
          Impacto potencial
          <select
            name="impact"
            defaultValue={REC_IMPACT.MODERADO}
            style={{ display: "block", width: "100%", marginTop: "0.35rem" }}
          >
            <option value={REC_IMPACT.BAIXO}>Baixo</option>
            <option value={REC_IMPACT.MODERADO}>Moderado</option>
            <option value={REC_IMPACT.ALTO}>Alto</option>
            <option value={REC_IMPACT.INDETERMINADO}>Indeterminado</option>
          </select>
        </label>
        <Field name="impactScope" label="Alcance do impacto" />
        <Field
          name="impactJustification"
          label="Justificativa do impacto"
          textarea
        />
        <label style={{ display: "block", marginTop: "0.5rem" }}>
          <input type="checkbox" name="forceInsufficient" /> Marcar como{" "}
          {MICROCOPY_REC.insufficient}
        </label>
        <button
          type="submit"
          className="btn"
          style={{ marginTop: "0.75rem" }}
        >
          {MICROCOPY_REC.create}
        </button>
      </form>
    </section>
  );
}

function Field({
  name,
  label,
  textarea,
}: {
  name: string;
  label: string;
  textarea?: boolean;
}) {
  return (
    <label style={{ display: "block", marginTop: "0.5rem" }}>
      {label}
      {textarea ? (
        <textarea
          name={name}
          required
          rows={3}
          style={{ display: "block", width: "100%", marginTop: "0.35rem" }}
        />
      ) : (
        <input
          name={name}
          required
          style={{ display: "block", width: "100%", marginTop: "0.35rem" }}
        />
      )}
    </label>
  );
}

function RecommendationItem({
  organizationId,
  siteId,
  rec,
  canReview,
}: {
  organizationId: string;
  siteId: string;
  rec: MaintenanceRecommendation;
  canReview: boolean;
}) {
  const confidence = parseRecConfidence(rec.confidence);
  const canSubmit = canSubmitForReview(
    rec.status,
    confidence,
    hasMinimumVerifiableSignal(rec),
  );
  const followUps = parseFollowUpLog(rec.followUpLog);

  return (
    <li>
      <strong>{rec.title}</strong> · {statusLabel(rec.status)} · confiança{" "}
      {rec.confidence.toLowerCase()} · impacto {rec.impact.toLowerCase()}
      <p className="hint">{rec.proposedAction}</p>
      <p className="hint">
        Sinal: {rec.signalSource} / {rec.signalReference} ·{" "}
        {rec.signalObservedAt.toLocaleString("pt-BR", {
          timeZone: "America/Sao_Paulo",
        })}
      </p>
      <p className="hint">{rec.signalJustification}</p>
      {rec.reviewNote ? (
        <p className="hint">
          Revisão: {rec.reviewNote}
          {rec.reviewedAt
            ? ` · ${rec.reviewedAt.toLocaleString("pt-BR", {
                timeZone: "America/Sao_Paulo",
              })}`
            : ""}
        </p>
      ) : null}
      {followUps.length > 0 ? (
        <ul>
          {followUps.map((f) => (
            <li key={`${f.at}-${f.note}`} className="hint">
              Acompanhamento ·{" "}
              {new Date(f.at).toLocaleString("pt-BR", {
                timeZone: "America/Sao_Paulo",
              })}
              : {f.note}
            </li>
          ))}
        </ul>
      ) : null}
      {rec.outcomeNote ? (
        <p className="hint">Resultado: {rec.outcomeNote}</p>
      ) : null}

      <div className="actions" style={{ marginTop: "0.35rem" }}>
        {canSubmit ? (
          <form
            action={submitRecommendationForReviewAction.bind(
              null,
              organizationId,
              siteId,
              rec.id,
            )}
          >
            <button type="submit" className="btn btn-secondary">
              {MICROCOPY_REC.submit}
            </button>
          </form>
        ) : null}

        {canReview && rec.status === REC_STATUS.EM_REVISAO ? (
          <form
            action={reviewMaintenanceRecommendationAction.bind(
              null,
              organizationId,
              siteId,
              rec.id,
            )}
            style={{ marginTop: "0.35rem" }}
          >
            <textarea
              name="reviewNote"
              required
              rows={2}
              placeholder="Motivo da revisão"
              style={{ display: "block", width: "100%" }}
            />
            <div style={{ display: "flex", gap: "0.35rem", marginTop: "0.35rem" }}>
              <button
                type="submit"
                name="decision"
                value="APROVADA"
                className="btn"
              >
                {MICROCOPY_REC.approve}
              </button>
              <button
                type="submit"
                name="decision"
                value="REJEITADA"
                className="btn btn-secondary"
              >
                {MICROCOPY_REC.reject}
              </button>
              <button
                type="submit"
                name="decision"
                value="RASCUNHO"
                className="btn btn-secondary"
              >
                {MICROCOPY_REC.returnDraft}
              </button>
            </div>
          </form>
        ) : null}

        {rec.status === REC_STATUS.APROVADA ? (
          <form
            action={startRecommendationFollowUpAction.bind(
              null,
              organizationId,
              siteId,
              rec.id,
            )}
          >
            <button type="submit" className="btn btn-secondary">
              {MICROCOPY_REC.startFollowUp}
            </button>
          </form>
        ) : null}

        {rec.status === REC_STATUS.EM_ACOMPANHAMENTO ? (
          <>
            <form
              action={appendRecommendationFollowUpAction.bind(
                null,
                organizationId,
                siteId,
                rec.id,
              )}
              style={{ marginTop: "0.35rem" }}
            >
              <textarea
                name="followUpNote"
                required
                rows={2}
                placeholder="Observação de acompanhamento"
                style={{ display: "block", width: "100%" }}
              />
              <button
                type="submit"
                className="btn btn-secondary"
                style={{ marginTop: "0.35rem" }}
              >
                {MICROCOPY_REC.addFollowUp}
              </button>
            </form>
            <form
              action={closeMaintenanceRecommendationAction.bind(
                null,
                organizationId,
                siteId,
                rec.id,
              )}
              style={{ marginTop: "0.35rem" }}
            >
              <textarea
                name="outcomeNote"
                required
                rows={2}
                placeholder="Resultado observado"
                style={{ display: "block", width: "100%" }}
              />
              <button type="submit" className="btn" style={{ marginTop: "0.35rem" }}>
                {MICROCOPY_REC.close}
              </button>
            </form>
          </>
        ) : null}
      </div>
    </li>
  );
}
