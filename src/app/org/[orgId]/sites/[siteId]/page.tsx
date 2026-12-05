import Link from "next/link";
import { redirect } from "next/navigation";
import { AppHeader } from "@/components/AppHeader";
import { AuthorizationActions } from "@/components/AuthorizationActions";
import {
  AUTH_STATUS,
  MICROCOPY_AUTH,
  authorizationStatusLabel,
  canRequestValidation,
  canViewEvidence,
  getSiteForUser,
  isPendingExpired,
  isReviewerRole,
} from "@/lib/authorization";
import { setActiveOrganization } from "@/lib/org-actions";
import { getCurrentUser } from "@/lib/session";
import { MICROCOPY } from "@/lib/sites";
import { prisma } from "@/lib/db";

export default async function SiteDetailPage({
  params,
}: {
  params: Promise<{ orgId: string; siteId: string }>;
}) {
  const { orgId, siteId } = await params;
  const user = await getCurrentUser();
  if (!user) redirect("/login");

  let site;
  let membership;
  try {
    const result = await getSiteForUser(user.id, orgId, siteId);
    site = result.site;
    membership = result.membership;
  } catch {
    redirect(`/org/${orgId}/sites`);
  }

  await setActiveOrganization(orgId);

  const orgName =
    (
      await prisma.organization.findUnique({
        where: { id: orgId },
        select: { name: true },
      })
    )?.name ?? "Organização";

  const expired = isPendingExpired(site);
  const statusLabel = authorizationStatusLabel(site);
  const showEvidence = canViewEvidence(membership.role) && !!site.evidenceRef;
  const otherReviewers = await prisma.membership.count({
    where: {
      organizationId: orgId,
      role: { in: ["owner", "reviewer"] },
      userId: { not: site.requestedByUserId ?? "" },
    },
  });

  return (
    <>
      <AppHeader
        email={user.email}
        organizationName={orgName}
        organizationId={orgId}
      />
      <main className="container page">
        <div className="page-head">
          <div>
            <h1>{site.name}</h1>
            <p className="counter">{site.urlDisplay}</p>
          </div>
          <div className="actions">
            <Link
              className="btn btn-secondary"
              href={`/org/${orgId}/sites/${site.id}/editar`}
            >
              Editar
            </Link>
            <Link className="btn btn-secondary" href={`/org/${orgId}/sites`}>
              Voltar
            </Link>
          </div>
        </div>

        <section className="form-panel">
          <p className="badge">{statusLabel}</p>
          <p className="hint">{MICROCOPY.statusComplement}</p>
          <p className="hint">{MICROCOPY_AUTH.eligibilityNote}</p>
          <p>
            <strong>Escopo:</strong> {site.authorizationScope}
          </p>
          {site.authorizationStatus === AUTH_STATUS.PENDING_REVIEW &&
          !expired &&
          otherReviewers === 0 ? (
            <div className="alert alert-warning" role="status">
              {MICROCOPY_AUTH.soloPending}
            </div>
          ) : null}
          {showEvidence ? (
            <div className="alert" role="status">
              <p>
                <strong>Nota da decisão:</strong> {site.decisionNote}
              </p>
              <p>
                <strong>Referência de evidência:</strong> {site.evidenceRef}
              </p>
            </div>
          ) : null}

          <AuthorizationActions
            organizationId={orgId}
            siteId={site.id}
            canRequest={canRequestValidation(site)}
            canDecide={
              isReviewerRole(membership.role) &&
              site.authorizationStatus === AUTH_STATUS.PENDING_REVIEW &&
              !expired &&
              site.requestedByUserId !== user.id
            }
            canRevoke={
              isReviewerRole(membership.role) &&
              site.authorizationStatus === AUTH_STATUS.APPROVED
            }
          />
        </section>
      </main>
    </>
  );
}
