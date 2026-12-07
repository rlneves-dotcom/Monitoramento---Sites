"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import {
  SCHEDULE_STATUS,
  setLocalProbeScheduleStatus,
  tickLocalProbeSchedule,
} from "@/lib/local-probe-schedule";
import { healthErrorMessage } from "@/lib/health";
import { localProbeErrorMessage } from "@/lib/local-probe";
import { getCurrentUser } from "@/lib/session";
import { MICROCOPY } from "@/lib/sites";

function revalidateSite(organizationId: string, siteId: string) {
  revalidatePath(`/org/${organizationId}/sites`);
  revalidatePath(`/org/${organizationId}/sites/${siteId}`);
  revalidatePath(`/org/${organizationId}/avisos`);
}

export async function enableLocalProbeScheduleAction(
  organizationId: string,
  siteId: string,
): Promise<void> {
  const user = await getCurrentUser();
  if (!user) redirect("/login");
  try {
    await setLocalProbeScheduleStatus(
      user.id,
      organizationId,
      siteId,
      SCHEDULE_STATUS.ENABLED,
    );
    await tickLocalProbeSchedule(user.id, organizationId, siteId);
    revalidateSite(organizationId, siteId);
    redirect(`/org/${organizationId}/sites/${siteId}?ok=schedule_enabled`);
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

export async function pauseLocalProbeScheduleAction(
  organizationId: string,
  siteId: string,
): Promise<void> {
  const user = await getCurrentUser();
  if (!user) redirect("/login");
  try {
    await setLocalProbeScheduleStatus(
      user.id,
      organizationId,
      siteId,
      SCHEDULE_STATUS.PAUSED,
    );
    revalidateSite(organizationId, siteId);
    redirect(`/org/${organizationId}/sites/${siteId}?ok=schedule_paused`);
  } catch (e) {
    const code = e instanceof Error ? e.message : "UNKNOWN";
    if (code === "NEXT_REDIRECT") throw e;
    redirect(
      `/org/${organizationId}/sites/${siteId}?err=${encodeURIComponent(MICROCOPY.unexpected)}`,
    );
  }
}

export async function tickLocalProbeScheduleAction(
  organizationId: string,
  siteId: string,
): Promise<void> {
  const user = await getCurrentUser();
  if (!user) redirect("/login");
  try {
    await tickLocalProbeSchedule(user.id, organizationId, siteId);
    revalidateSite(organizationId, siteId);
    redirect(`/org/${organizationId}/sites/${siteId}?ok=schedule_tick`);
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
