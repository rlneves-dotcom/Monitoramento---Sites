"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import {
  addVersionDeployContext,
  softRemoveVersionDeployContext,
} from "@/lib/version-deploy-context";
import { getCurrentUser } from "@/lib/session";
import { MICROCOPY } from "@/lib/sites";

function revalidateSite(organizationId: string, siteId: string) {
  revalidatePath(`/org/${organizationId}/sites`);
  revalidatePath(`/org/${organizationId}/sites/${siteId}`);
}

function versionDeployErrorMessage(code: string): string {
  switch (code) {
    case "VERSION_DEPLOY_LIMIT":
      return "Limite de 100 registros ativos por site.";
    case "VERSION_LABEL_EMPTY":
      return "Versão obrigatória.";
    case "VERSION_LABEL_TOO_LONG":
      return "Versão acima de 80 caracteres.";
    case "NOTES_TOO_LONG":
      return "Notas acima de 280 caracteres.";
    case "VERSION_LABEL_FORBIDDEN":
    case "NOTES_FORBIDDEN":
      return "Entrada rejeitada (URL, credencial ou segredo).";
    case "DEPLOYED_AT_INVALID":
      return "Horário do deploy inválido.";
    case "TIMEZONE_INVALID":
      return "Fuso horário inválido.";
    case "VERSION_DEPLOY_NOT_FOUND":
    case "SITE_NOT_FOUND":
      return "Registro não encontrado neste site.";
    case "FORBIDDEN_ORG":
      return "Sem permissão nesta organização.";
    default:
      return "";
  }
}

export async function addVersionDeployContextAction(
  organizationId: string,
  siteId: string,
  formData: FormData,
): Promise<void> {
  const user = await getCurrentUser();
  if (!user) redirect("/login");
  try {
    await addVersionDeployContext(user.id, organizationId, siteId, {
      versionLabel: String(formData.get("versionLabel") ?? ""),
      notes: String(formData.get("notes") ?? ""),
      deployedAtLocal: String(formData.get("deployedAtLocal") ?? ""),
      timezone: String(formData.get("timezone") ?? ""),
    });
    revalidateSite(organizationId, siteId);
    redirect(`/org/${organizationId}/sites/${siteId}?ok=version_deploy_added`);
  } catch (e) {
    const code = e instanceof Error ? e.message : "UNKNOWN";
    if (code === "NEXT_REDIRECT") throw e;
    const msg = versionDeployErrorMessage(code) || MICROCOPY.unexpected;
    redirect(
      `/org/${organizationId}/sites/${siteId}?err=${encodeURIComponent(msg)}`,
    );
  }
}

export async function removeVersionDeployContextAction(
  organizationId: string,
  siteId: string,
  recordId: string,
): Promise<void> {
  const user = await getCurrentUser();
  if (!user) redirect("/login");
  try {
    await softRemoveVersionDeployContext(
      user.id,
      organizationId,
      siteId,
      recordId,
    );
    revalidateSite(organizationId, siteId);
    redirect(
      `/org/${organizationId}/sites/${siteId}?ok=version_deploy_removed`,
    );
  } catch (e) {
    const code = e instanceof Error ? e.message : "UNKNOWN";
    if (code === "NEXT_REDIRECT") throw e;
    const msg = versionDeployErrorMessage(code) || MICROCOPY.unexpected;
    redirect(
      `/org/${organizationId}/sites/${siteId}?err=${encodeURIComponent(msg)}`,
    );
  }
}
