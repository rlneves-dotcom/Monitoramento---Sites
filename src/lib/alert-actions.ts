"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import type { ActionResult } from "@/lib/auth-actions";
import {
  MICROCOPY_ALERTS,
  alertErrorMessage,
  markAlertFalsePositive,
  markAlertRead,
  setAlertPreferences,
  setSiteAlertMuted,
} from "@/lib/alerts";
import { getCurrentUser } from "@/lib/session";
import { MICROCOPY } from "@/lib/sites";

export async function markAlertReadAction(
  organizationId: string,
  alertId: string,
): Promise<void> {
  const user = await getCurrentUser();
  if (!user) redirect("/login");
  try {
    await markAlertRead(user.id, organizationId, alertId);
    // Contagem do cabeçalho (layout) + caixa de avisos
    revalidatePath(`/org/${organizationId}`, "layout");
    revalidatePath(`/org/${organizationId}/avisos`);
    revalidatePath(`/org/${organizationId}/sites`);
    redirect(`/org/${organizationId}/avisos?ok=read`);
  } catch (e) {
    const code = e instanceof Error ? e.message : "UNKNOWN";
    if (code === "NEXT_REDIRECT") throw e;
    redirect(
      `/org/${organizationId}/avisos?err=${encodeURIComponent(alertErrorMessage(code) || MICROCOPY.unexpected)}`,
    );
  }
}

export async function markAlertFalsePositiveAction(
  organizationId: string,
  alertId: string,
): Promise<void> {
  const user = await getCurrentUser();
  if (!user) redirect("/login");
  try {
    await markAlertFalsePositive(user.id, organizationId, alertId);
    revalidatePath(`/org/${organizationId}/avisos`);
    redirect(`/org/${organizationId}/avisos?ok=fp`);
  } catch (e) {
    const code = e instanceof Error ? e.message : "UNKNOWN";
    if (code === "NEXT_REDIRECT") throw e;
    redirect(
      `/org/${organizationId}/avisos?err=${encodeURIComponent(alertErrorMessage(code) || MICROCOPY.unexpected)}`,
    );
  }
}

export async function saveAlertPreferencesAction(
  organizationId: string,
  _prev: ActionResult,
  formData: FormData,
): Promise<ActionResult> {
  const user = await getCurrentUser();
  if (!user) return { ok: false, error: MICROCOPY.authError };
  try {
    await setAlertPreferences(user.id, organizationId, {
      notifyConfirmed: formData.get("notifyConfirmed") === "on",
      notifyRecovered: formData.get("notifyRecovered") === "on",
    });
    revalidatePath(`/org/${organizationId}/avisos`);
    redirect(`/org/${organizationId}/avisos?ok=prefs`);
  } catch (e) {
    const code = e instanceof Error ? e.message : "UNKNOWN";
    if (code === "NEXT_REDIRECT") throw e;
    return { ok: false, error: MICROCOPY.unexpected };
  }
}

export async function setSiteAlertMutedAction(
  organizationId: string,
  siteId: string,
  muted: boolean,
): Promise<void> {
  const user = await getCurrentUser();
  if (!user) redirect("/login");
  try {
    await setSiteAlertMuted(user.id, organizationId, siteId, muted);
    revalidatePath(`/org/${organizationId}/sites/${siteId}`);
    revalidatePath(`/org/${organizationId}/avisos`);
    redirect(
      `/org/${organizationId}/sites/${siteId}?ok=${muted ? "mute" : "unmute"}`,
    );
  } catch (e) {
    const code = e instanceof Error ? e.message : "UNKNOWN";
    if (code === "NEXT_REDIRECT") throw e;
    redirect(
      `/org/${organizationId}/sites/${siteId}?err=${encodeURIComponent(alertErrorMessage(code) || MICROCOPY.unexpected)}`,
    );
  }
}

export { MICROCOPY_ALERTS };
