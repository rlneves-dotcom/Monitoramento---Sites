"use server";

import { redirect } from "next/navigation";
import {
  cancelMaintenanceWindow,
  createMaintenanceWindow,
} from "@/lib/maintenance";
import { getCurrentUser } from "@/lib/session";

function parseLocalSpToUtc(date: string, time: string): Date {
  // Interpreta campos datetime-local como America/Sao_Paulo (UTC-3 fixo, sem DST neste produto).
  const iso = `${date}T${time}:00-03:00`;
  return new Date(iso);
}

export async function createMaintenanceWindowAction(
  organizationId: string,
  siteId: string,
  formData: FormData,
) {
  const user = await getCurrentUser();
  if (!user) redirect("/login");

  const dateStart = String(formData.get("dateStart") ?? "");
  const timeStart = String(formData.get("timeStart") ?? "");
  const dateEnd = String(formData.get("dateEnd") ?? "");
  const timeEnd = String(formData.get("timeEnd") ?? "");
  const reason = String(formData.get("reason") ?? "");

  try {
    const startsAt = parseLocalSpToUtc(dateStart, timeStart);
    const endsAt = parseLocalSpToUtc(dateEnd, timeEnd);
    await createMaintenanceWindow(user.id, organizationId, siteId, {
      startsAt,
      endsAt,
      reason,
    });
  } catch (e) {
    const msg = e instanceof Error ? e.message : "ERRO";
    redirect(
      `/org/${organizationId}/sites/${siteId}?err=${encodeURIComponent(msg)}`,
    );
  }
  redirect(`/org/${organizationId}/sites/${siteId}?ok=maintenance_created`);
}

export async function cancelMaintenanceWindowAction(
  organizationId: string,
  siteId: string,
  windowId: string,
) {
  const user = await getCurrentUser();
  if (!user) redirect("/login");

  try {
    await cancelMaintenanceWindow(user.id, organizationId, siteId, windowId);
  } catch (e) {
    const msg = e instanceof Error ? e.message : "ERRO";
    redirect(
      `/org/${organizationId}/sites/${siteId}?err=${encodeURIComponent(msg)}`,
    );
  }
  redirect(`/org/${organizationId}/sites/${siteId}?ok=maintenance_canceled`);
}
