import { redirect } from "next/navigation";
import { OrgAppHeader } from "@/components/OrgAppHeader";
import { SiteForm } from "@/components/SiteForm";
import { prisma } from "@/lib/db";
import { requireMembership } from "@/lib/org";
import { getCurrentUser } from "@/lib/session";
import { updateSiteAction } from "@/lib/site-actions";

export default async function EditSitePage({
  params,
}: {
  params: Promise<{ orgId: string; siteId: string }>;
}) {
  const { orgId, siteId } = await params;
  const user = await getCurrentUser();
  if (!user) redirect("/login");

  let membership;
  try {
    membership = await requireMembership(user.id, orgId);
  } catch {
    redirect("/organizacao");
  }

  const site = await prisma.site.findFirst({
    where: { id: siteId, organizationId: orgId },
  });
  if (!site) {
    redirect(`/org/${orgId}/sites`);
  }

  const boundAction = updateSiteAction.bind(null, orgId, siteId);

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
          mode="edit"
          action={boundAction}
          initial={{
            name: site.name,
            address: site.hostnameNormalized,
            authorizationScope: site.authorizationScope,
          }}
        />
      </main>
    </>
  );
}
