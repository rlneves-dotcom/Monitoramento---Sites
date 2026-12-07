"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { prepareMvpDemoJourney } from "@/lib/mvp-demo-journey";
import { getCurrentUser } from "@/lib/session";

export async function prepareMvpDemoJourneyAction(
  organizationId: string,
): Promise<void> {
  const user = await getCurrentUser();
  if (!user) redirect("/login");
  try {
    await prepareMvpDemoJourney(user.id, organizationId);
    revalidatePath(`/org/${organizationId}/jornada-mvp`);
    revalidatePath(`/org/${organizationId}/sites`);
    redirect(`/org/${organizationId}/jornada-mvp?ok=prepared`);
  } catch (e) {
    if (e instanceof Error && e.message === "NEXT_REDIRECT") throw e;
    const digest = (e as { digest?: string } | null)?.digest;
    if (digest?.startsWith("NEXT_REDIRECT")) throw e;
    redirect(
      `/org/${organizationId}/jornada-mvp?err=${encodeURIComponent("Falha ao preparar o cenário.")}`,
    );
  }
}
