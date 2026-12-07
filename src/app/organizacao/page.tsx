import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { AcceptInviteForm } from "@/components/AcceptInviteForm";
import { AppHeader } from "@/components/AppHeader";
import { OnboardingChecklist } from "@/components/OnboardingChecklist";
import { OrgCreateForm } from "@/components/OrgCreateForm";
import {
  MICROCOPY_ONBOARDING,
  deriveOnboardingProgress,
  onboardingUnavailable,
  type OnboardingView,
} from "@/lib/onboarding";
import { listOrganizationsForUser } from "@/lib/org";
import {
  getActiveOrganizationId,
  selectOrganizationAction,
} from "@/lib/org-actions";
import { getCurrentUser } from "@/lib/session";
import { listSitesForOrg } from "@/lib/sites";
import { MICROCOPY_TEAM } from "@/lib/team";

export const metadata: Metadata = {
  robots: { index: false, follow: false },
};

export default async function OrganizationPage() {
  const user = await getCurrentUser();
  if (!user) {
    redirect("/login");
  }

  let onboarding: OnboardingView = onboardingUnavailable();
  let memberships: Awaited<ReturnType<typeof listOrganizationsForUser>> = [];
  let contextOrgId: string | null = null;

  try {
    memberships = await listOrganizationsForUser(user.id);
    const activeId = await getActiveOrganizationId();
    const activeValid =
      activeId &&
      memberships.some((m) => m.organizationId === activeId)
        ? activeId
        : null;
    contextOrgId =
      activeValid ??
      (memberships.length === 1 ? memberships[0].organizationId : null);

    let siteCount = 0;
    if (contextOrgId) {
      const sites = await listSitesForOrg(user.id, contextOrgId);
      siteCount = sites.length;
    }

    onboarding = deriveOnboardingProgress({
      organizationCount: memberships.length,
      siteCount,
    });
  } catch {
    onboarding = onboardingUnavailable();
    memberships = [];
    contextOrgId = null;
  }

  return (
    <>
      <AppHeader email={user.email} />
      <main className="container page">
        <h1>Sua organização</h1>
        <p className="lead">
          Crie uma organização ou selecione uma existente para gerenciar sites.
        </p>

        <OnboardingChecklist
          view={onboarding}
          organizationId={contextOrgId}
          retryHref="/organizacao"
        />

        {onboarding.loaded && memberships.length === 0 ? (
          <div className="empty-state" role="status">
            <p>{MICROCOPY_ONBOARDING.emptyNoOrg}</p>
            <p className="hint">{MICROCOPY_TEAM.inviteAcceptHint}</p>
            <p>
              <Link className="btn btn-primary" href="/convite">
                {MICROCOPY_TEAM.inviteAcceptCta}
              </Link>
            </p>
          </div>
        ) : null}

        <AcceptInviteForm />

        {memberships.length > 0 ? (
          <div className="org-list" aria-label="Organizações acessíveis">
            {memberships.map((m) => (
              <div key={m.id} className="org-item">
                <div>
                  <strong>{m.organization.name}</strong>
                  <p className="muted" style={{ margin: "0.2rem 0 0" }}>
                    Papel: {m.role}
                  </p>
                </div>
                <form action={selectOrganizationAction}>
                  <input
                    type="hidden"
                    name="organizationId"
                    value={m.organizationId}
                  />
                  <button type="submit" className="btn btn-primary">
                    Selecionar
                  </button>
                </form>
              </div>
            ))}
          </div>
        ) : null}

        <OrgCreateForm />
      </main>
    </>
  );
}
