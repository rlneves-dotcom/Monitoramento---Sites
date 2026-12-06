"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import {
  appendRecommendationFollowUp,
  closeMaintenanceRecommendation,
  createMaintenanceRecommendation,
  reviewMaintenanceRecommendation,
  startRecommendationFollowUp,
  submitRecommendationForReview,
} from "@/lib/maintenance-recommendation";
import { getCurrentUser } from "@/lib/session";
import { MICROCOPY } from "@/lib/sites";

function revalidateSite(organizationId: string, siteId: string) {
  revalidatePath(`/org/${organizationId}/sites`);
  revalidatePath(`/org/${organizationId}/sites/${siteId}`);
}

function recErrorMessage(code: string): string {
  switch (code) {
    case "REC_LIMIT":
      return "Limite de recomendações ativas neste site.";
    case "TITLE_EMPTY":
    case "ACTION_EMPTY":
    case "SIGNAL_SOURCE_EMPTY":
    case "SIGNAL_REF_EMPTY":
    case "SIGNAL_JUST_EMPTY":
    case "CONF_JUST_EMPTY":
    case "IMPACT_SCOPE_EMPTY":
    case "IMPACT_JUST_EMPTY":
    case "REVIEW_NOTE_EMPTY":
    case "FOLLOWUP_EMPTY":
    case "OUTCOME_EMPTY":
      return "Campo obrigatório vazio.";
    case "TITLE_TOO_LONG":
    case "ACTION_TOO_LONG":
    case "SIGNAL_SOURCE_TOO_LONG":
    case "SIGNAL_REF_TOO_LONG":
    case "SIGNAL_JUST_TOO_LONG":
    case "CONF_JUST_TOO_LONG":
    case "IMPACT_SCOPE_TOO_LONG":
    case "IMPACT_JUST_TOO_LONG":
    case "REVIEW_NOTE_TOO_LONG":
    case "FOLLOWUP_TOO_LONG":
    case "OUTCOME_TOO_LONG":
      return "Texto acima do limite.";
    case "TEXT_FORBIDDEN":
      return "Entrada rejeitada (URL, credencial ou segredo).";
    case "CONFIDENCE_INVALID":
      return "Confiança inválida.";
    case "IMPACT_INVALID":
      return "Impacto inválido.";
    case "SIGNAL_DATE_INVALID":
      return "Data da observação do sinal inválida.";
    case "INCIDENT_NOT_FOUND":
    case "REC_NOT_FOUND":
    case "SITE_NOT_FOUND":
      return "Registro não encontrado neste site.";
    case "SUBMIT_NOT_ALLOWED":
      return "Envio para revisão não permitido (evidência/confiança insuficientes).";
    case "REVIEW_NOT_ALLOWED":
      return "Transição de revisão não permitida neste estado.";
    case "FOLLOWUP_NOT_ALLOWED":
      return "Acompanhamento não permitido neste estado.";
    case "CLOSE_NOT_ALLOWED":
      return "Encerramento não permitido neste estado.";
    case "REC_CLOSED":
      return "Recomendação encerrada não pode ser editada.";
    case "FORBIDDEN_ROLE":
    case "FORBIDDEN_ORG":
      return "Sem permissão para esta operação.";
    default:
      return "";
  }
}

function redirectErr(
  organizationId: string,
  siteId: string,
  code: string,
): never {
  const msg = recErrorMessage(code) || MICROCOPY.unexpected;
  redirect(
    `/org/${organizationId}/sites/${siteId}?err=${encodeURIComponent(msg)}`,
  );
}

function parseFormInput(formData: FormData) {
  const observedRaw = String(formData.get("signalObservedAt") ?? "").trim();
  const signalObservedAt = observedRaw ? new Date(observedRaw) : new Date(NaN);
  return {
    title: String(formData.get("title") ?? ""),
    proposedAction: String(formData.get("proposedAction") ?? ""),
    signalSource: String(formData.get("signalSource") ?? ""),
    signalReference: String(formData.get("signalReference") ?? ""),
    signalObservedAt,
    signalJustification: String(formData.get("signalJustification") ?? ""),
    confidence: String(formData.get("confidence") ?? ""),
    confidenceJustification: String(
      formData.get("confidenceJustification") ?? "",
    ),
    impact: String(formData.get("impact") ?? ""),
    impactScope: String(formData.get("impactScope") ?? ""),
    impactJustification: String(formData.get("impactJustification") ?? ""),
    forceInsufficient: formData.get("forceInsufficient") === "on",
  };
}

export async function createMaintenanceRecommendationAction(
  organizationId: string,
  siteId: string,
  formData: FormData,
): Promise<void> {
  const user = await getCurrentUser();
  if (!user) redirect("/login");
  try {
    const incidentId = String(formData.get("incidentId") ?? "").trim();
    if (!incidentId) throw new Error("INCIDENT_NOT_FOUND");
    await createMaintenanceRecommendation(
      user.id,
      organizationId,
      siteId,
      incidentId,
      parseFormInput(formData),
    );
    revalidateSite(organizationId, siteId);
    redirect(`/org/${organizationId}/sites/${siteId}?ok=rec_created`);
  } catch (e) {
    const code = e instanceof Error ? e.message : "UNKNOWN";
    if (code === "NEXT_REDIRECT") throw e;
    redirectErr(organizationId, siteId, code);
  }
}

export async function submitRecommendationForReviewAction(
  organizationId: string,
  siteId: string,
  recommendationId: string,
): Promise<void> {
  const user = await getCurrentUser();
  if (!user) redirect("/login");
  try {
    await submitRecommendationForReview(
      user.id,
      organizationId,
      siteId,
      recommendationId,
    );
    revalidateSite(organizationId, siteId);
    redirect(`/org/${organizationId}/sites/${siteId}?ok=rec_submitted`);
  } catch (e) {
    const code = e instanceof Error ? e.message : "UNKNOWN";
    if (code === "NEXT_REDIRECT") throw e;
    redirectErr(organizationId, siteId, code);
  }
}

export async function reviewMaintenanceRecommendationAction(
  organizationId: string,
  siteId: string,
  recommendationId: string,
  formData: FormData,
): Promise<void> {
  const user = await getCurrentUser();
  if (!user) redirect("/login");
  try {
    const decision = String(formData.get("decision") ?? "") as
      | "APROVADA"
      | "REJEITADA"
      | "RASCUNHO";
    if (
      decision !== "APROVADA" &&
      decision !== "REJEITADA" &&
      decision !== "RASCUNHO"
    ) {
      throw new Error("REVIEW_NOT_ALLOWED");
    }
    await reviewMaintenanceRecommendation(
      user.id,
      organizationId,
      siteId,
      recommendationId,
      decision,
      String(formData.get("reviewNote") ?? ""),
    );
    revalidateSite(organizationId, siteId);
    redirect(`/org/${organizationId}/sites/${siteId}?ok=rec_reviewed`);
  } catch (e) {
    const code = e instanceof Error ? e.message : "UNKNOWN";
    if (code === "NEXT_REDIRECT") throw e;
    redirectErr(organizationId, siteId, code);
  }
}

export async function startRecommendationFollowUpAction(
  organizationId: string,
  siteId: string,
  recommendationId: string,
): Promise<void> {
  const user = await getCurrentUser();
  if (!user) redirect("/login");
  try {
    await startRecommendationFollowUp(
      user.id,
      organizationId,
      siteId,
      recommendationId,
    );
    revalidateSite(organizationId, siteId);
    redirect(`/org/${organizationId}/sites/${siteId}?ok=rec_followup`);
  } catch (e) {
    const code = e instanceof Error ? e.message : "UNKNOWN";
    if (code === "NEXT_REDIRECT") throw e;
    redirectErr(organizationId, siteId, code);
  }
}

export async function appendRecommendationFollowUpAction(
  organizationId: string,
  siteId: string,
  recommendationId: string,
  formData: FormData,
): Promise<void> {
  const user = await getCurrentUser();
  if (!user) redirect("/login");
  try {
    await appendRecommendationFollowUp(
      user.id,
      organizationId,
      siteId,
      recommendationId,
      String(formData.get("followUpNote") ?? ""),
    );
    revalidateSite(organizationId, siteId);
    redirect(`/org/${organizationId}/sites/${siteId}?ok=rec_followup_note`);
  } catch (e) {
    const code = e instanceof Error ? e.message : "UNKNOWN";
    if (code === "NEXT_REDIRECT") throw e;
    redirectErr(organizationId, siteId, code);
  }
}

export async function closeMaintenanceRecommendationAction(
  organizationId: string,
  siteId: string,
  recommendationId: string,
  formData: FormData,
): Promise<void> {
  const user = await getCurrentUser();
  if (!user) redirect("/login");
  try {
    await closeMaintenanceRecommendation(
      user.id,
      organizationId,
      siteId,
      recommendationId,
      String(formData.get("outcomeNote") ?? ""),
    );
    revalidateSite(organizationId, siteId);
    redirect(`/org/${organizationId}/sites/${siteId}?ok=rec_closed`);
  } catch (e) {
    const code = e instanceof Error ? e.message : "UNKNOWN";
    if (code === "NEXT_REDIRECT") throw e;
    redirectErr(organizationId, siteId, code);
  }
}
