"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import {
  addStepToJourney,
  createJourney,
  evaluateJourney,
} from "@/lib/synthetic-commerce";
import { getCurrentUser } from "@/lib/session";
import { MICROCOPY } from "@/lib/sites";

function revalidateSite(organizationId: string, siteId: string) {
  revalidatePath(`/org/${organizationId}/sites`);
  revalidatePath(`/org/${organizationId}/sites/${siteId}`);
}

function commerceErrorMessage(code: string): string {
  switch (code) {
    case "JOURNEY_LIMIT":
      return "Limite de 10 jornadas por site.";
    case "STEP_LIMIT":
      return "Limite de 10 etapas por jornada.";
    case "JOURNEY_NO_STEPS":
      return "Jornada precisa de pelo menos 1 etapa.";
    case "JOURNEY_NOT_FOUND":
      return "Jornada não encontrada neste site.";
    case "LABEL_EMPTY":
    case "VALUE_EMPTY":
      return "Campo obrigatório vazio.";
    case "LABEL_TOO_LONG":
    case "VALUE_TOO_LONG":
      return "Texto acima de 80 caracteres.";
    case "LABEL_FORBIDDEN":
    case "VALUE_FORBIDDEN":
      return "Entrada rejeitada (URL, credencial ou segredo).";
    case "SITE_NOT_FOUND":
      return "Site não encontrado nesta organização.";
    default:
      return "";
  }
}

export async function createJourneyAction(
  organizationId: string,
  siteId: string,
  formData: FormData,
): Promise<void> {
  const user = await getCurrentUser();
  if (!user) redirect("/login");
  try {
    const label = String(formData.get("label") ?? "");
    await createJourney(user.id, organizationId, siteId, label);
    revalidateSite(organizationId, siteId);
    redirect(`/org/${organizationId}/sites/${siteId}?ok=journey_created`);
  } catch (e) {
    const code = e instanceof Error ? e.message : "UNKNOWN";
    if (code === "NEXT_REDIRECT") throw e;
    const msg = commerceErrorMessage(code) || MICROCOPY.unexpected;
    redirect(
      `/org/${organizationId}/sites/${siteId}?err=${encodeURIComponent(msg)}`,
    );
  }
}

export async function addStepAction(
  organizationId: string,
  siteId: string,
  journeyId: string,
  formData: FormData,
): Promise<void> {
  const user = await getCurrentUser();
  if (!user) redirect("/login");
  try {
    await addStepToJourney(user.id, organizationId, siteId, journeyId, {
      label: String(formData.get("label") ?? ""),
      expectedValue: String(formData.get("expectedValue") ?? ""),
    });
    revalidateSite(organizationId, siteId);
    redirect(`/org/${organizationId}/sites/${siteId}?ok=step_added`);
  } catch (e) {
    const code = e instanceof Error ? e.message : "UNKNOWN";
    if (code === "NEXT_REDIRECT") throw e;
    const msg = commerceErrorMessage(code) || MICROCOPY.unexpected;
    redirect(
      `/org/${organizationId}/sites/${siteId}?err=${encodeURIComponent(msg)}`,
    );
  }
}

export async function evaluateJourneyAction(
  organizationId: string,
  siteId: string,
  journeyId: string,
  formData: FormData,
): Promise<void> {
  const user = await getCurrentUser();
  if (!user) redirect("/login");
  try {
    const observedByStepId: Record<string, string | undefined> = {};
    for (const [key, value] of formData.entries()) {
      if (key.startsWith("observed_")) {
        observedByStepId[key.slice("observed_".length)] = String(value);
      }
    }
    await evaluateJourney(
      user.id,
      organizationId,
      siteId,
      journeyId,
      observedByStepId,
    );
    revalidateSite(organizationId, siteId);
    redirect(`/org/${organizationId}/sites/${siteId}?ok=journey_evaluated`);
  } catch (e) {
    const code = e instanceof Error ? e.message : "UNKNOWN";
    if (code === "NEXT_REDIRECT") throw e;
    const msg = commerceErrorMessage(code) || MICROCOPY.unexpected;
    redirect(
      `/org/${organizationId}/sites/${siteId}?err=${encodeURIComponent(msg)}`,
    );
  }
}
