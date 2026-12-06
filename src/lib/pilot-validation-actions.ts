"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import {
  MICROCOPY_PILOT,
  recordPilotHumanVerdict,
} from "@/lib/pilot-validation";
import { getCurrentUser } from "@/lib/session";
import { MICROCOPY } from "@/lib/sites";

function revalidateSite(organizationId: string, siteId: string) {
  revalidatePath(`/org/${organizationId}/sites`);
  revalidatePath(`/org/${organizationId}/sites/${siteId}`);
}

function verdictErrorMessage(code: string): string {
  switch (code) {
    case "VERDICT_INVALID":
      return "Veredito inválido.";
    case "NOTE_TOO_LONG":
      return "Nota acima de 500 caracteres.";
    case "SITE_NOT_FOUND":
      return "Site não encontrado nesta organização.";
    case "FORBIDDEN_ROLE":
    case "FORBIDDEN_ORG":
      return "Sem permissão para registrar veredito.";
    default:
      return "";
  }
}

export async function recordPilotHumanVerdictAction(
  organizationId: string,
  siteId: string,
  formData: FormData,
): Promise<void> {
  const user = await getCurrentUser();
  if (!user) redirect("/login");
  try {
    await recordPilotHumanVerdict(
      user.id,
      organizationId,
      siteId,
      String(formData.get("verdict") ?? ""),
      String(formData.get("note") ?? ""),
    );
    revalidateSite(organizationId, siteId);
    redirect(
      `/org/${organizationId}/sites/${siteId}?ok=pilot_verdict_recorded`,
    );
  } catch (e) {
    const code = e instanceof Error ? e.message : "UNKNOWN";
    if (code === "NEXT_REDIRECT") throw e;
    const msg = verdictErrorMessage(code) || MICROCOPY.unexpected;
    redirect(
      `/org/${organizationId}/sites/${siteId}?err=${encodeURIComponent(msg)}`,
    );
  }
}

/** Mensagem de flash para ok=pilot_verdict_recorded */
export function pilotVerdictFlash(ok: string | undefined): string | null {
  if (ok === "pilot_verdict_recorded") return MICROCOPY_PILOT.recordedOk;
  return null;
}
