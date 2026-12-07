"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import {
  createLocalFixture,
  evaluateSiteKeywordFixtures,
  keywordErrorMessage,
  upsertKeywordExpectation,
} from "@/lib/keyword-integrity";
import { getCurrentUser } from "@/lib/session";
import { MICROCOPY } from "@/lib/sites";

function revalidateSite(organizationId: string, siteId: string) {
  revalidatePath(`/org/${organizationId}/sites/${siteId}`);
}

export async function saveKeywordExpectationAction(
  organizationId: string,
  siteId: string,
  formData: FormData,
): Promise<void> {
  const user = await getCurrentUser();
  if (!user) redirect("/login");
  try {
    const raw = String(formData.get("expectedKeyword") ?? "");
    await upsertKeywordExpectation(user.id, organizationId, siteId, raw);
    revalidateSite(organizationId, siteId);
    redirect(`/org/${organizationId}/sites/${siteId}?ok=keyword_saved`);
  } catch (e) {
    const code = e instanceof Error ? e.message : "UNKNOWN";
    if (code === "NEXT_REDIRECT") throw e;
    const msg = keywordErrorMessage(code) || MICROCOPY.unexpected;
    redirect(
      `/org/${organizationId}/sites/${siteId}?err=${encodeURIComponent(msg)}`,
    );
  }
}

export async function createFixtureAction(
  organizationId: string,
  siteId: string,
  formData: FormData,
): Promise<void> {
  const user = await getCurrentUser();
  if (!user) redirect("/login");
  try {
    await createLocalFixture(user.id, organizationId, siteId, {
      fixtureKey: String(formData.get("fixtureKey") ?? ""),
      body: String(formData.get("body") ?? ""),
      availability: String(formData.get("availability") ?? "AVAILABLE"),
    });
    revalidateSite(organizationId, siteId);
    redirect(`/org/${organizationId}/sites/${siteId}?ok=fixture_saved`);
  } catch (e) {
    const code = e instanceof Error ? e.message : "UNKNOWN";
    if (code === "NEXT_REDIRECT") throw e;
    const msg =
      code === "P2002"
        ? "Já existe fixture com esse identificador neste site."
        : keywordErrorMessage(code) || MICROCOPY.unexpected;
    redirect(
      `/org/${organizationId}/sites/${siteId}?err=${encodeURIComponent(msg)}`,
    );
  }
}

export async function evaluateKeywordFixturesAction(
  organizationId: string,
  siteId: string,
): Promise<void> {
  const user = await getCurrentUser();
  if (!user) redirect("/login");
  try {
    await evaluateSiteKeywordFixtures(user.id, organizationId, siteId);
    revalidateSite(organizationId, siteId);
    redirect(`/org/${organizationId}/sites/${siteId}?ok=keyword_evaluated`);
  } catch (e) {
    const code = e instanceof Error ? e.message : "UNKNOWN";
    if (code === "NEXT_REDIRECT") throw e;
    const msg = keywordErrorMessage(code) || MICROCOPY.unexpected;
    redirect(
      `/org/${organizationId}/sites/${siteId}?err=${encodeURIComponent(msg)}`,
    );
  }
}
