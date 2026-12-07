"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import type { ActionResult } from "@/lib/auth-actions";
import { getCurrentUser } from "@/lib/session";
import { MICROCOPY } from "@/lib/sites";
import { setActiveOrganization } from "@/lib/org-actions";
import {
  acceptInvite,
  cancelInvite,
  createReviewerInvite,
  promoteMemberToReviewer,
  revokeReviewerRole,
  teamErrorMessage,
} from "@/lib/team";

export type InviteActionResult = ActionResult & { token?: string };

export async function createInviteAction(
  organizationId: string,
  _prev: InviteActionResult,
  formData: FormData,
): Promise<InviteActionResult> {
  const user = await getCurrentUser();
  if (!user) return { ok: false, error: MICROCOPY.authError };
  try {
    const email = String(formData.get("email") || "");
    const { token } = await createReviewerInvite(
      user.id,
      organizationId,
      email,
    );
    // Não colocar mensagem de sucesso em `error` (o form trata error como falha).
    // revalidatePath fica a cargo do client após exibir o token — evita reexecução
    // da action com FormData vazio que sobrescrevia o sucesso por TEAM_EMAIL_INVALID.
    return { ok: true, token };
  } catch (e) {
    const code = e instanceof Error ? e.message : "UNKNOWN";
    return {
      ok: false,
      error: teamErrorMessage(code) || MICROCOPY.unexpected,
    };
  }
}

export async function cancelInviteAction(
  organizationId: string,
  inviteId: string,
): Promise<ActionResult> {
  const user = await getCurrentUser();
  if (!user) return { ok: false, error: MICROCOPY.authError };
  try {
    await cancelInvite(user.id, organizationId, inviteId);
    revalidatePath(`/org/${organizationId}/equipe`);
    redirect(`/org/${organizationId}/equipe?ok=invite_cancelled`);
  } catch (e) {
    if (e && typeof e === "object" && "digest" in e) throw e;
    const code = e instanceof Error ? e.message : "UNKNOWN";
    return {
      ok: false,
      error: teamErrorMessage(code) || MICROCOPY.unexpected,
    };
  }
}

export async function acceptInviteAction(
  _prev: ActionResult,
  formData: FormData,
): Promise<ActionResult> {
  const user = await getCurrentUser();
  if (!user) return { ok: false, error: MICROCOPY.authError };
  try {
    const result = await acceptInvite(
      user.id,
      String(formData.get("token") || ""),
    );
    // Cookie no Server Action (antes do redirect) — EquipePage não pode setar no render.
    await setActiveOrganization(result.organizationId);
    revalidatePath(`/org/${result.organizationId}/equipe`);
    revalidatePath("/organizacao");
    redirect(`/org/${result.organizationId}/equipe?ok=invite_accepted`);
  } catch (e) {
    if (e && typeof e === "object" && "digest" in e) throw e;
    const code = e instanceof Error ? e.message : "UNKNOWN";
    return {
      ok: false,
      error: teamErrorMessage(code) || MICROCOPY.unexpected,
    };
  }
}

export async function promoteReviewerAction(
  organizationId: string,
  targetUserId: string,
): Promise<ActionResult> {
  const user = await getCurrentUser();
  if (!user) return { ok: false, error: MICROCOPY.authError };
  try {
    await promoteMemberToReviewer(user.id, organizationId, targetUserId);
    revalidatePath(`/org/${organizationId}/equipe`);
    redirect(`/org/${organizationId}/equipe?ok=reviewer_assigned`);
  } catch (e) {
    if (e && typeof e === "object" && "digest" in e) throw e;
    const code = e instanceof Error ? e.message : "UNKNOWN";
    return {
      ok: false,
      error: teamErrorMessage(code) || MICROCOPY.unexpected,
    };
  }
}

export async function revokeReviewerAction(
  organizationId: string,
  targetUserId: string,
): Promise<ActionResult> {
  const user = await getCurrentUser();
  if (!user) return { ok: false, error: MICROCOPY.authError };
  try {
    await revokeReviewerRole(user.id, organizationId, targetUserId);
    revalidatePath(`/org/${organizationId}/equipe`);
    redirect(`/org/${organizationId}/equipe?ok=reviewer_revoked`);
  } catch (e) {
    if (e && typeof e === "object" && "digest" in e) throw e;
    const code = e instanceof Error ? e.message : "UNKNOWN";
    return {
      ok: false,
      error: teamErrorMessage(code) || MICROCOPY.unexpected,
    };
  }
}
