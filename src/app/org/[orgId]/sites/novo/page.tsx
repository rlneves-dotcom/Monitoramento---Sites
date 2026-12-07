import { redirect } from "next/navigation";
import { OrgAppHeader } from "@/components/OrgAppHeader";
import { SiteForm } from "@/components/SiteForm";
import { requireMembership } from "@/lib/org";
import { getCurrentUser } from "@/lib/session";
import { createSiteAction } from "@/lib/site-actions";
import { getOrgSiteStats } from "@/lib/sites";

export default async function NewSitePage({
  params,
}: {
  params: Promise<{ orgId: string }>;
}) {
  const { orgId } = await params;
  const user = await getCurrentUser();
  if (!user) redirect("/login");

  let membership;
  try {
    membership = await requireMembership(user.id, orgId);
  } catch {
    redirect("/organizacao");
  }

  const stats = await getOrgSiteStats(orgId);
  const boundAction = createSiteAction.bind(null, orgId);

  return (
    <>
      <OrgAppHeader
        email={user.email}
        userId={user.id}
        organizationName={membership.organization.name}
        organizationId={orgId}
      />
      <main className="container page">
        <SiteForm
          organizationId={orgId}
          mode="create"
          action={boundAction}
          atLimit={stats.atLimit}
        />
      </main>
    </>
  );
}
