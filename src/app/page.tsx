import { redirect } from "next/navigation";
import { getCurrentUser } from "@/lib/session";
import { resolveActiveOrganizationId } from "@/lib/org-actions";

export default async function HomePage() {
  const user = await getCurrentUser();
  if (!user) {
    redirect("/login");
  }
  const activeOrg = await resolveActiveOrganizationId(user.id);
  if (activeOrg) {
    redirect(`/org/${activeOrg}/sites`);
  }
  redirect("/organizacao");
}
