"use server";

import { redirect } from "next/navigation";
import { cookies } from "next/headers";
import { createOrganization, requireMembership } from "@/lib/org";
import { getCurrentUser } from "@/lib/session";
import { MICROCOPY } from "@/lib/sites";
import type { ActionResult } from "@/lib/auth-actions";
import { ACTIVE_ORG_COOKIE } from "@/lib/org-constants";

export async function setActiveOrganization(organizationId: string): Promise<void> {
  const store = await cookies();
  // Em RSC, cookies().set falha; se já estiver correto, não mutar.
  if (store.get(ACTIVE_ORG_COOKIE)?.value === organizationId) {
    return;
  }
  try {
    store.set(ACTIVE_ORG_COOKIE, organizationId, {
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
      sameSite: "lax",
      path: "/",
      maxAge: 60 * 60 * 24 * 30,
    });
  } catch {
    // Render de Server Component: mutação só em Server Action / Route Handler.
    // Chamadores em action (accept/select/create) devem setar antes do redirect.
  }
}

export async function clearActiveOrganization(): Promise<void> {
  const store = await cookies();
  try {
    store.delete(ACTIVE_ORG_COOKIE);
  } catch {
    // Idem: delete também é mutação — no-op em RSC.
  }
}

export async function getActiveOrganizationId(): Promise<string | null> {
  const store = await cookies();
  return store.get(ACTIVE_ORG_COOKIE)?.value ?? null;
}

/**
 * Resolve a org ativa somente se o usuário tiver membership.
 * Cookie órfão/inválido é limpo — validação central no servidor (A1).
 */
export async function resolveActiveOrganizationId(
  userId: string,
): Promise<string | null> {
  const orgId = await getActiveOrganizationId();
  if (!orgId) return null;
  try {
    await requireMembership(userId, orgId);
    return orgId;
  } catch {
    await clearActiveOrganization();
    return null;
  }
}

export async function createOrganizationAction(
  _prev: ActionResult,
  formData: FormData,
): Promise<ActionResult> {
  const user = await getCurrentUser();
  if (!user) {
    return { ok: false, error: MICROCOPY.authError };
  }

  const name = String(formData.get("name") || "");
  try {
    const org = await createOrganization(user.id, name);
    await setActiveOrganization(org.id);
    redirect(`/org/${org.id}/sites`);
  } catch (e) {
    const code = e instanceof Error ? e.message : "UNKNOWN";
    if (code === "ORG_NAME_INVALID") {
      return { ok: false, error: "Informe um nome entre 2 e 80 caracteres." };
    }
    return { ok: false, error: MICROCOPY.unexpected };
  }
}

export async function selectOrganizationAction(formData: FormData): Promise<void> {
  const user = await getCurrentUser();
  if (!user) {
    redirect("/login");
  }
  const organizationId = String(formData.get("organizationId") || "");
  try {
    await requireMembership(user.id, organizationId);
  } catch {
    redirect("/organizacao");
  }
  await setActiveOrganization(organizationId);
  redirect(`/org/${organizationId}/sites`);
}
