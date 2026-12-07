"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import {
  acceptAssistedHypothesisEvidence,
  addIncidentEvidence,
  softRemoveIncidentEvidence,
} from "@/lib/incident-evidence";
import {
  buildAcceptedHypothesisDescription,
  canAcceptHypothesis,
  computeAssistedHypotheses,
  HYPOTHESIS_TEMPLATE,
  type HypothesisTemplateId,
} from "@/lib/diagnostic-hypotheses";
import { buildIncidentDiagnosticView } from "@/lib/diagnostic-panel";
import { prisma } from "@/lib/db";
import { getCurrentUser } from "@/lib/session";
import { MICROCOPY } from "@/lib/sites";

function revalidateSite(organizationId: string, siteId: string) {
  revalidatePath(`/org/${organizationId}/sites`);
  revalidatePath(`/org/${organizationId}/sites/${siteId}`);
}

function evidenceErrorMessage(code: string): string {
  switch (code) {
    case "EVIDENCE_LIMIT":
      return "Limite de 20 evidências ativas por incidente.";
    case "DESCRIPTION_EMPTY":
    case "VERSION_REF_EMPTY":
      return "Campo obrigatório vazio.";
    case "DESCRIPTION_TOO_LONG":
    case "VERSION_REF_TOO_LONG":
      return "Texto acima de 2.000 caracteres.";
    case "DESCRIPTION_FORBIDDEN":
    case "VERSION_REF_FORBIDDEN":
      return "Entrada rejeitada (URL, credencial ou segredo).";
    case "VERSION_REF_ONLY_FOR_VERSION_KIND":
      return "versionRef só para tipo referência de versão.";
    case "EVIDENCE_KIND_INVALID":
      return "Tipo de evidência inválido.";
    case "INCIDENT_NOT_FOUND":
    case "EVIDENCE_NOT_FOUND":
      return "Registro não encontrado neste site.";
    case "FORBIDDEN_ORG":
      return "Sem permissão nesta organização.";
    case "ACCEPT_KEY_EMPTY":
    case "HYPOTHESIS_NOT_ACCEPTABLE":
    case "HYPOTHESIS_TEMPLATE_INVALID":
      return "Hipótese não pode ser aceita neste estado.";
    default:
      return "";
  }
}

function parseTemplateId(raw: string): HypothesisTemplateId {
  if (
    raw === HYPOTHESIS_TEMPLATE.RECURRING_FAILURE ||
    raw === HYPOTHESIS_TEMPLATE.SOURCE_DIVERGENCE ||
    raw === HYPOTHESIS_TEMPLATE.RECOVERY_AFTER_FAILURE
  ) {
    return raw;
  }
  throw new Error("HYPOTHESIS_TEMPLATE_INVALID");
}

export async function addIncidentEvidenceAction(
  organizationId: string,
  siteId: string,
  incidentId: string,
  formData: FormData,
): Promise<void> {
  const user = await getCurrentUser();
  if (!user) redirect("/login");
  try {
    const occurredRaw = String(formData.get("occurredAt") ?? "").trim();
    const occurredAt = occurredRaw ? new Date(occurredRaw) : undefined;
    if (occurredAt && Number.isNaN(occurredAt.getTime())) {
      throw new Error("OCCURRED_AT_INVALID");
    }
    await addIncidentEvidence(user.id, organizationId, siteId, incidentId, {
      evidenceKind: String(formData.get("evidenceKind") ?? ""),
      description: String(formData.get("description") ?? ""),
      versionRef: String(formData.get("versionRef") ?? ""),
      isHypothesis: formData.get("isHypothesis") === "on",
      occurredAt,
      source: String(formData.get("source") ?? "CLIENT_PROVIDED"),
    });
    revalidateSite(organizationId, siteId);
    redirect(`/org/${organizationId}/sites/${siteId}?ok=evidence_added`);
  } catch (e) {
    const code = e instanceof Error ? e.message : "UNKNOWN";
    if (code === "NEXT_REDIRECT") throw e;
    const msg =
      evidenceErrorMessage(code) ||
      (code === "OCCURRED_AT_INVALID"
        ? "Horário inválido."
        : MICROCOPY.unexpected);
    redirect(
      `/org/${organizationId}/sites/${siteId}?err=${encodeURIComponent(msg)}`,
    );
  }
}

export async function removeIncidentEvidenceAction(
  organizationId: string,
  siteId: string,
  evidenceId: string,
): Promise<void> {
  const user = await getCurrentUser();
  if (!user) redirect("/login");
  try {
    await softRemoveIncidentEvidence(
      user.id,
      organizationId,
      siteId,
      evidenceId,
    );
    revalidateSite(organizationId, siteId);
    redirect(`/org/${organizationId}/sites/${siteId}?ok=evidence_removed`);
  } catch (e) {
    const code = e instanceof Error ? e.message : "UNKNOWN";
    if (code === "NEXT_REDIRECT") throw e;
    const msg = evidenceErrorMessage(code) || MICROCOPY.unexpected;
    redirect(
      `/org/${organizationId}/sites/${siteId}?err=${encodeURIComponent(msg)}`,
    );
  }
}

/**
 * Aceite explícito de hipótese assistida (SPRINT-037).
 * Revalida sinais no servidor; descarte permanece só na sessão do cliente.
 */
export async function acceptAssistedHypothesisAction(
  organizationId: string,
  siteId: string,
  incidentId: string,
  formData: FormData,
): Promise<void> {
  const user = await getCurrentUser();
  if (!user) redirect("/login");
  try {
    const templateId = parseTemplateId(
      String(formData.get("templateId") ?? ""),
    );
    const acceptKey = String(formData.get("acceptKey") ?? "").trim();
    if (!acceptKey) throw new Error("ACCEPT_KEY_EMPTY");

    const [incident, observations, evidences, deploys] = await Promise.all([
      prisma.siteIncident.findFirst({
        where: { id: incidentId, organizationId, siteId },
      }),
      prisma.siteObservation.findMany({
        where: { organizationId, siteId },
        orderBy: { observedAt: "desc" },
        take: 100,
      }),
      prisma.incidentEvidence.findMany({
        where: { organizationId, siteId, incidentId, removedAt: null },
      }),
      prisma.siteVersionDeployContext.findMany({
        where: { organizationId, siteId },
      }),
    ]);
    if (!incident) throw new Error("INCIDENT_NOT_FOUND");

    const view = buildIncidentDiagnosticView(
      incident,
      observations,
      evidences,
      deploys,
    );
    const assisted = computeAssistedHypotheses(view);
    const suggestion = assisted.suggestions.find(
      (s) => s.templateId === templateId && s.acceptKey === acceptKey,
    );
    if (
      !suggestion ||
      !canAcceptHypothesis(suggestion, assisted.confidenceAvailable)
    ) {
      throw new Error("HYPOTHESIS_NOT_ACCEPTABLE");
    }

    await acceptAssistedHypothesisEvidence(
      user.id,
      organizationId,
      siteId,
      incidentId,
      {
        acceptKey: suggestion.acceptKey,
        description: buildAcceptedHypothesisDescription(
          suggestion.templateId,
          suggestion.acceptKey,
          suggestion.supportSignals,
        ),
      },
    );

    revalidateSite(organizationId, siteId);
    redirect(
      `/org/${organizationId}/sites/${siteId}?diagIncident=${incidentId}&ok=hypothesis_accepted`,
    );
  } catch (e) {
    const code = e instanceof Error ? e.message : "UNKNOWN";
    if (code === "NEXT_REDIRECT") throw e;
    const msg = evidenceErrorMessage(code) || MICROCOPY.unexpected;
    redirect(
      `/org/${organizationId}/sites/${siteId}?diagIncident=${incidentId}&err=${encodeURIComponent(msg)}`,
    );
  }
}
