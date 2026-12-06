"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { evaluateAndRecordScheduleHistory } from "@/lib/schedule-task-history";
import { getCurrentUser } from "@/lib/session";
import { MICROCOPY } from "@/lib/sites";

function revalidateSite(organizationId: string, siteId: string) {
  revalidatePath(`/org/${organizationId}/sites`);
  revalidatePath(`/org/${organizationId}/sites/${siteId}`);
}

export async function evaluateScheduleHistoryAction(
  organizationId: string,
  siteId: string,
): Promise<void> {
  const user = await getCurrentUser();
  if (!user) redirect("/login");
  try {
    await evaluateAndRecordScheduleHistory(user.id, organizationId, siteId);
    revalidateSite(organizationId, siteId);
    redirect(`/org/${organizationId}/sites/${siteId}?ok=schedule_history`);
  } catch (e) {
    const code = e instanceof Error ? e.message : "UNKNOWN";
    if (code === "NEXT_REDIRECT") throw e;
    redirect(
      `/org/${organizationId}/sites/${siteId}?err=${encodeURIComponent(MICROCOPY.unexpected)}`,
    );
  }
}
