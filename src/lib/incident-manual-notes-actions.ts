"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import {
  MICROCOPY_INCIDENT_NOTES,
  createIncidentManualNote,
} from "@/lib/incident-manual-notes";
import { getCurrentUser } from "@/lib/session";
import { MICROCOPY } from "@/lib/sites";

function revalidateSite(organizationId: string, siteId: string) {
  revalidatePath(`/org/${organizationId}/sites`);
  revalidatePath(`/org/${organizationId}/sites/${siteId}`);
}

function noteErrorMessage(code: string): string {
  switch (code) {
    case "NOTE_EMPTY":
      return "Informe o texto da anotação.";
    case "NOTE_TOO_LONG":
      return "Anotação acima de 500 caracteres.";
    case "INCIDENT_NOT_FOUND":
      return "Incidente não encontrado neste site.";
    case "FORBIDDEN_ORG":
      return "Sem permissão nesta organização.";
    default:
      return "";
  }
}

export async function createIncidentManualNoteAction(
  organizationId: string,
  siteId: string,
  incidentId: string,
  formData: FormData,
): Promise<void> {
  const user = await getCurrentUser();
  if (!user) redirect("/login");
  try {
    await createIncidentManualNote(
      user.id,
      organizationId,
      siteId,
      incidentId,
      String(formData.get("body") ?? ""),
    );
    revalidateSite(organizationId, siteId);
    redirect(
      `/org/${organizationId}/sites/${siteId}?ok=incident_note_recorded&incident=${encodeURIComponent(incidentId)}`,
    );
  } catch (e) {
    const code = e instanceof Error ? e.message : "UNKNOWN";
    if (code === "NEXT_REDIRECT") throw e;
    const msg = noteErrorMessage(code) || MICROCOPY.unexpected;
    redirect(
      `/org/${organizationId}/sites/${siteId}?err=${encodeURIComponent(msg)}&incident=${encodeURIComponent(incidentId)}`,
    );
  }
}

export function incidentNoteFlash(ok: string | undefined): string | null {
  if (ok === "incident_note_recorded") return MICROCOPY_INCIDENT_NOTES.recordedOk;
  return null;
}
