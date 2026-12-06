import Link from "next/link";
import { redirect } from "next/navigation";
import { OrgAppHeader } from "@/components/OrgAppHeader";
import { requireMembership } from "@/lib/org";
import { setActiveOrganization } from "@/lib/org-actions";
import {
  MICROCOPY_RETENTION,
  getOrgRetentionPolicyView,
} from "@/lib/retention-policy";
import { getCurrentUser } from "@/lib/session";

export default async function RetencaoPage({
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

  if (membership.role !== "owner") {
    return (
      <>
        <OrgAppHeader
          email={user.email}
          userId={user.id}
          organizationName={membership.organization.name}
          organizationId={orgId}
        />
        <main className="container page">
          <h1>{MICROCOPY_RETENTION.title}</h1>
          <p className="hint" role="status">
            {MICROCOPY_RETENTION.ownerOnly}
          </p>
          <Link className="btn btn-secondary" href={`/org/${orgId}/sites`}>
            Voltar
          </Link>
        </main>
      </>
    );
  }

  let policy;
  try {
    policy = await getOrgRetentionPolicyView(user.id, orgId);
  } catch {
    redirect(`/org/${orgId}/sites`);
  }

  return (
    <>
      <OrgAppHeader
        email={user.email}
        userId={user.id}
        organizationName={membership.organization.name}
        organizationId={orgId}
      />
      <main className="container page">
        <div className="page-head">
          <div>
            <h1>{MICROCOPY_RETENTION.title}</h1>
            <p className="counter">{MICROCOPY_RETENTION.subtitle}</p>
          </div>
          <div className="actions">
            <Link className="btn btn-secondary" href={`/org/${orgId}/plano`}>
              Plano
            </Link>
            <Link className="btn btn-secondary" href={`/org/${orgId}/sites`}>
              Sites
            </Link>
          </div>
        </div>

        <p className="hint" role="note">
          {MICROCOPY_RETENTION.hint}
        </p>
        <p className="hint">{MICROCOPY_RETENTION.sameForAllOrgs}</p>

        <section className="form-panel" aria-label={MICROCOPY_RETENTION.title}>
          <ul className="timeline">
            {policy.rules.map((rule) => (
              <li key={rule.id}>
                <strong>{rule.label}</strong>
                <p>
                  {rule.kindLabel}: {rule.valueLabel}
                </p>
                <p className="hint">{rule.detail}</p>
              </li>
            ))}
          </ul>
        </section>
      </main>
    </>
  );
}
