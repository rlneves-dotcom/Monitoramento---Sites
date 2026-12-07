"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import {
  decideSiteValidation,
  requestSiteValidation,
  revokeSiteAuthorization,
} from "@/lib/authorization";
import { getCurrentUser } from "@/lib/session";
import {
  createSite,
  deactivateSite,
  MICROCOPY,
  reactivateSite,
  siteErrorMessage,
  updateSite,
} from "@/lib/sites";
import type { ActionResult } from "@/lib/auth-actions";

function readSiteForm(formData: FormData) {
  return {
    name: String(formData.get("name") || ""),
    address: String(formData.get("address") || ""),
    authorizationDeclared: formData.get("authorizationDeclared") === "on",
    authorizationScope: String(formData.get("authorizationScope") || ""),
  };
}

export async function createSiteAction(
  organizationId: string,
  _prev: ActionResult,
  formData: FormData,
): Promise<ActionResult> {
  const user = await getCurrentUser();
  if (!user) {
    return { ok: false, error: MICROCOPY.authError };
  }

  try {
    await createSite(user.id, organizationId, readSiteForm(formData));
    revalidatePath(`/org/${organizationId}/sites`);
    redirect(`/org/${organizationId}/sites?ok=created`);
  } catch (e) {
    if (e && typeof e === "object" && "digest" in e) throw e;
    const code = e instanceof Error ? e.message : "UNKNOWN";
    return { ok: false, error: siteErrorMessage(code), code } as ActionResult & {
      code?: string;
    };
  }
}

export async function updateSiteAction(
  organizationId: string,
  siteId: string,
  _prev: ActionResult,
  formData: FormData,
): Promise<ActionResult> {
  const user = await getCurrentUser();
  if (!user) {
    return { ok: false, error: MICROCOPY.authError };
  }

  try {
    await updateSite(user.id, organizationId, siteId, readSiteForm(formData));
    revalidatePath(`/org/${organizationId}/sites`);
    redirect(`/org/${organizationId}/sites?ok=updated`);
  } catch (e) {
    if (e && typeof e === "object" && "digest" in e) throw e;
    const code = e instanceof Error ? e.message : "UNKNOWN";
    return { ok: false, error: siteErrorMessage(code) };
  }
}

export async function deactivateSiteAction(
  organizationId: string,
  siteId: string,
): Promise<ActionResult> {
  const user = await getCurrentUser();
  if (!user) {
    return { ok: false, error: MICROCOPY.authError };
  }
  try {
    await deactivateSite(user.id, organizationId, siteId);
    revalidatePath(`/org/${organizationId}/sites`);
    redirect(`/org/${organizationId}/sites?ok=deactivated`);
  } catch (e) {
    if (e && typeof e === "object" && "digest" in e) throw e;
    const code = e instanceof Error ? e.message : "UNKNOWN";
    return { ok: false, error: siteErrorMessage(code) };
  }
}

export async function reactivateSiteAction(
  organizationId: string,
  siteId: string,
): Promise<ActionResult> {
  const user = await getCurrentUser();
  if (!user) {
    return { ok: false, error: MICROCOPY.authError };
  }
  try {
    await reactivateSite(user.id, organizationId, siteId);
    revalidatePath(`/org/${organizationId}/sites`);
    redirect(`/org/${organizationId}/sites?ok=reactivated`);
  } catch (e) {
    if (e && typeof e === "object" && "digest" in e) throw e;
    const code = e instanceof Error ? e.message : "UNKNOWN";
    return { ok: false, error: siteErrorMessage(code) };
  }
}

export async function requestValidationAction(
  organizationId: string,
  siteId: string,
): Promise<ActionResult> {
  const user = await getCurrentUser();
  if (!user) {
    return { ok: false, error: MICROCOPY.authError };
  }
  try {
    await requestSiteValidation(user.id, organizationId, siteId);
    revalidatePath(`/org/${organizationId}/sites`);
    revalidatePath(`/org/${organizationId}/sites/${siteId}`);
    redirect(`/org/${organizationId}/sites?ok=auth_requested`);
  } catch (e) {
    if (e && typeof e === "object" && "digest" in e) throw e;
    const code = e instanceof Error ? e.message : "UNKNOWN";
    return { ok: false, error: siteErrorMessage(code) };
  }
}

export async function decideValidationAction(
  organizationId: string,
  siteId: string,
  formData: FormData,
): Promise<ActionResult> {
  const user = await getCurrentUser();
  if (!user) {
    return { ok: false, error: MICROCOPY.authError };
  }
  const decisionRaw = String(formData.get("decision") || "");
  const decision =
    decisionRaw === "APPROVE" || decisionRaw === "REJECT" ? decisionRaw : null;
  if (!decision) {
    return { ok: false, error: MICROCOPY.unexpected };
  }
  try {
    await decideSiteValidation(
      user.id,
      organizationId,
      siteId,
      decision,
      String(formData.get("note") || ""),
      String(formData.get("evidenceRef") || ""),
    );
    revalidatePath(`/org/${organizationId}/sites`);
    revalidatePath(`/org/${organizationId}/sites/${siteId}`);
    redirect(
      `/org/${organizationId}/sites?ok=${decision === "APPROVE" ? "auth_approved" : "auth_rejected"}`,
    );
  } catch (e) {
    if (e && typeof e === "object" && "digest" in e) throw e;
    const code = e instanceof Error ? e.message : "UNKNOWN";
    return { ok: false, error: siteErrorMessage(code) };
  }
}

export async function revokeAuthorizationAction(
  organizationId: string,
  siteId: string,
  formData: FormData,
): Promise<ActionResult> {
  const user = await getCurrentUser();
  if (!user) {
    return { ok: false, error: MICROCOPY.authError };
  }
  try {
    await revokeSiteAuthorization(
      user.id,
      organizationId,
      siteId,
      String(formData.get("reason") || ""),
    );
    revalidatePath(`/org/${organizationId}/sites`);
    revalidatePath(`/org/${organizationId}/sites/${siteId}`);
    redirect(`/org/${organizationId}/sites?ok=auth_revoked`);
  } catch (e) {
    if (e && typeof e === "object" && "digest" in e) throw e;
    const code = e instanceof Error ? e.message : "UNKNOWN";
    return { ok: false, error: siteErrorMessage(code) };
  }
}
