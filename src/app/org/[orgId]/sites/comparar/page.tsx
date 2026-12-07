import Link from "next/link";
import { redirect } from "next/navigation";
import type { Metadata } from "next";
import { OrgAppHeader } from "@/components/OrgAppHeader";
import {
  SiteHealthComparePanel,
  type CompareRowPayload,
} from "@/components/SiteHealthComparePanel";
import { getOrgHealthSummaries } from "@/lib/health";
import { buildSiteHealthHomeRow } from "@/lib/health-home-summary";
import { MICROCOPY_COMPARE } from "@/lib/health-site-compare";
import { requireMembership } from "@/lib/org";
import { setActiveOrganization } from "@/lib/org-actions";
import { getCurrentUser } from "@/lib/session";
import { listSitesForOrg } from "@/lib/sites";

export const metadata: Metadata = {
  robots: { index: false, follow: false },
};

export default async function SiteHealthComparePage({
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

  await setActiveOrganization(orgId);

  const [sites, healthMap] = await Promise.all([
    listSitesForOrg(user.id, orgId),
    getOrgHealthSummaries(user.id, orgId),
  ]);

  const now = new Date();
  const rowsBySiteId: Record<string, CompareRowPayload> = {};
  for (const site of sites) {
    const summary = healthMap.get(site.id);
    if (!summary) {
      rowsBySiteId[site.id] = { siteId: site.id, row: null, summaryAbsent: false };
      continue;
    }
    const row = buildSiteHealthHomeRow(summary, now);
    rowsBySiteId[site.id] = {
      siteId: site.id,
      row,
      summaryAbsent:
        row.freshness.kind === "MISSING" && !row.classificationCode,
    };
  }

  return (
    <>
      <OrgAppHeader
        key={orgId}
        email={user.email}
        userId={user.id}
        organizationName={membership.organization.name}
        organizationId={orgId}
      />
      <main className="container page">
        <div className="page-head">
          <div>
            <h1>{MICROCOPY_COMPARE.title}</h1>
            <p className="counter">{MICROCOPY_COMPARE.hint}</p>
          </div>
          <div className="actions">
            <Link
              className="btn btn-secondary"
              href={`/org/${orgId}/sites`}
            >
              {MICROCOPY_COMPARE.backToSites}
            </Link>
          </div>
        </div>

        <SiteHealthComparePanel
          key={orgId}
          organizationId={orgId}
          sites={sites.map((s) => ({
            id: s.id,
            name: s.name,
            active: s.active,
          }))}
          rowsBySiteId={rowsBySiteId}
        />
      </main>
    </>
  );
}
