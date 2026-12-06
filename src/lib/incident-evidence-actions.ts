"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import {
  addIncidentEvidence,
  softRemoveIncidentEvidence,
} from "@/lib/incident-evidence";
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
    default:
      return "";
  }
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
