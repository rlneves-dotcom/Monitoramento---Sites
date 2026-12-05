"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import type { ActionResult } from "@/lib/auth-actions";
import {
  MICROCOPY_PLAN,
  assignPlan,
  planErrorMessage,
} from "@/lib/plans";
import { getCurrentUser } from "@/lib/session";
import { MICROCOPY } from "@/lib/sites";

export async function assignPlanAction(
  organizationId: string,
  _prev: ActionResult,
  formData: FormData,
): Promise<ActionResult> {
  const user = await getCurrentUser();
  if (!user) return { ok: false, error: MICROCOPY.authError };

  const planCode = String(formData.get("planCode") || "").trim();
  const maxSitesRaw = String(formData.get("maxSites") || "").trim();
  const maxInvRaw = String(formData.get("maxInvestigations") || "").trim();

  const opts: { maxSites?: number; maxInvestigationsPerMonth?: number } = {};
  if (maxSitesRaw) {
    const n = Number(maxSitesRaw);
    if (!Number.isInteger(n)) {
      return { ok: false, error: MICROCOPY_PLAN.enterpriseNeedsSites };
    }
    opts.maxSites = n;
  }
  if (maxInvRaw) {
    const n = Number(maxInvRaw);
    if (!Number.isInteger(n) || n < 0) {
      return { ok: false, error: "Informe investigações ≥ 0." };
    }
    opts.maxInvestigationsPerMonth = n;
  }

  try {
    await assignPlan(user.id, organizationId, planCode, opts);
    revalidatePath(`/org/${organizationId}/plano`);
    revalidatePath(`/org/${organizationId}/sites`);
    redirect(`/org/${organizationId}/plano?ok=changed`);
  } catch (e) {
    const code = e instanceof Error ? e.message : "UNKNOWN";
    if (code === "NEXT_REDIRECT") throw e;
    return {
      ok: false,
      error: planErrorMessage(code) || MICROCOPY.unexpected,
    };
  }
}
