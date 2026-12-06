"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import {
  ensureLocalProbeSite,
  healthErrorMessage,
  recordLocalProbeObservation,
} from "@/lib/health";
import { localProbeErrorMessage } from "@/lib/local-probe";
import { getCurrentUser } from "@/lib/session";
import { MICROCOPY } from "@/lib/sites";

export async function ensureLocalProbeSiteAction(
  organizationId: string,
): Promise<void> {
  const user = await getCurrentUser();
  if (!user) redirect("/login");
  try {
    const site = await ensureLocalProbeSite(user.id, organizationId);
    revalidatePath(`/org/${organizationId}/sites`);
    redirect(`/org/${organizationId}/sites/${site.id}`);
  } catch (e) {
    const code = e instanceof Error ? e.message : "UNKNOWN";
    if (code === "NEXT_REDIRECT") throw e;
    redirect(
      `/org/${organizationId}/sites?err=${encodeURIComponent(MICROCOPY.unexpected)}`,
    );
  }
}

export async function observeLocalNowAction(
  organizationId: string,
  siteId: string,
): Promise<void> {
  const user = await getCurrentUser();
  if (!user) redirect("/login");
  try {
    await recordLocalProbeObservation(user.id, organizationId, siteId);
    revalidatePath(`/org/${organizationId}/sites`);
    revalidatePath(`/org/${organizationId}/sites/${siteId}`);
    revalidatePath(`/org/${organizationId}/avisos`);
    redirect(
      `/org/${organizationId}/sites/${siteId}?ok=local_obs`,
    );
  } catch (e) {
    const code = e instanceof Error ? e.message : "UNKNOWN";
    if (code === "NEXT_REDIRECT") throw e;
    const msg =
      localProbeErrorMessage(code) ||
      healthErrorMessage(code) ||
      MICROCOPY.unexpected;
    redirect(
      `/org/${organizationId}/sites/${siteId}?err=${encodeURIComponent(msg)}`,
    );
  }
}
