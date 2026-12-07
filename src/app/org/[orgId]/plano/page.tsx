import Link from "next/link";
import { redirect } from "next/navigation";
import type { Metadata } from "next";
import { OrgAppHeader } from "@/components/OrgAppHeader";
import { OrgUsageHistoryPanel } from "@/components/OrgUsageHistoryPanel";
import { OrgUsagePanel } from "@/components/OrgUsagePanel";
import { PlanAssignForm } from "@/components/PlanAssignForm";
import { requireMembership } from "@/lib/org";
import { setActiveOrganization } from "@/lib/org-actions";
import {
  MICROCOPY_PLAN,
  getOrgPlanView,
  listAssignablePlans,
} from "@/lib/plans";
import {
  MICROCOPY_USAGE,
  getOrgUsageHistoryView,
  getOrgUsageView,
  type OrgUsageHistoryView,
} from "@/lib/usage";
import { getCurrentUser } from "@/lib/session";

export const metadata: Metadata = {
  robots: { index: false, follow: false },
};

export default async function PlanoPage({
  params,
  searchParams,
}: {
  params: Promise<{ orgId: string }>;
  searchParams: Promise<{ ok?: string }>;
}) {
  const { orgId } = await params;
  const query = await searchParams;
  const user = await getCurrentUser();
  if (!user) redirect("/login");

  let membership;
  try {
    membership = await requireMembership(user.id, orgId);
  } catch {
    redirect("/organizacao");
  }

  await setActiveOrganization(orgId);
  const view = await getOrgPlanView(user.id, orgId);
  const isOwner = membership.role === "owner";
  const plans = listAssignablePlans();
  const usage = isOwner
    ? await getOrgUsageView(user.id, orgId).catch(() => null)
    : null;
  let history: OrgUsageHistoryView | null = null;
  if (isOwner) {
    history = await getOrgUsageHistoryView(user.id, orgId).catch(() => null);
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
            <h1>{MICROCOPY_PLAN.title}</h1>
            <p className="counter">{MICROCOPY_PLAN.noCharge}</p>
          </div>
          <div className="actions">
            <Link className="btn btn-secondary" href={`/org/${orgId}/sites`}>
              Sites
            </Link>
            <Link className="btn btn-secondary" href={`/org/${orgId}/equipe`}>
              Equipe
            </Link>
          </div>
        </div>

        {query.ok === "changed" ? (
          <div className="alert alert-success" role="status">
            {MICROCOPY_PLAN.changed}
          </div>
        ) : null}

        {view.overLimit ? (
          <div className="alert alert-warning" role="status">
            {MICROCOPY_PLAN.overLimit}
          </div>
        ) : null}

        {view.planLegacyCustom ? (
          <div className="alert alert-warning" role="status">
            {MICROCOPY_PLAN.legacy}
          </div>
        ) : null}

        <section className="site-item" aria-label="Resumo do plano">
          <div className="site-meta">
            <h2>{view.planName}</h2>
            <p>Preço de referência: {view.priceLabel}</p>
            <p>
              Sites ativos: {view.activeCount} / {view.maxSites}
              {view.overLimit ? " (excedente)" : view.atLimit ? " (no limite)" : ""}
            </p>
            <p>
              Investigações/mês (franquia do plano):{" "}
              {view.maxInvestigationsPerMonth}
            </p>
            {view.catalogNotes ? <p className="hint">{view.catalogNotes}</p> : null}
            <p className="hint">{MICROCOPY_PLAN.noCharge}</p>
          </div>
        </section>

        {isOwner && usage ? <OrgUsagePanel view={usage} /> : null}
        {isOwner && history ? <OrgUsageHistoryPanel view={history} /> : null}
        {!isOwner ? (
          <p className="hint" style={{ marginTop: "1rem" }}>
            {MICROCOPY_USAGE.ownerOnly}
          </p>
        ) : null}

        {isOwner ? (
          <section aria-label="Alterar plano" style={{ marginTop: "1.5rem" }}>
            <h2>Alterar plano</h2>
            <p className="hint">
              Somente o owner. Sem checkout ou cobrança real.
            </p>
            <PlanAssignForm
              organizationId={orgId}
              plans={plans}
              currentPlanCode={
                view.planCode === "CUSTOM_LEGACY" ? "DEVELOPER" : view.planCode
              }
              currentMaxSites={view.maxSites}
              currentMaxInvestigations={view.maxInvestigationsPerMonth}
            />
          </section>
        ) : (
          <p className="hint" style={{ marginTop: "1rem" }}>
            {MICROCOPY_PLAN.notOwner}
          </p>
        )}
      </main>
    </>
  );
}
