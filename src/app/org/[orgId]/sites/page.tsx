import Link from "next/link";
import { redirect } from "next/navigation";
import type { Metadata } from "next";
import { OrgAppHeader } from "@/components/OrgAppHeader";
import { ConfirmDeactivateButton } from "@/components/ConfirmDeactivateButton";
import { OnboardingChecklist } from "@/components/OnboardingChecklist";
import { ReactivateButton } from "@/components/ReactivateButton";
import {
  authorizationStatusLabel,
  canRequestValidation,
  MICROCOPY_AUTH,
} from "@/lib/authorization";
import {
  MICROCOPY_ONBOARDING,
  deriveOnboardingProgress,
  onboardingUnavailable,
  type OnboardingView,
} from "@/lib/onboarding";
import { requireMembership } from "@/lib/org";
import { setActiveOrganization } from "@/lib/org-actions";
import { getCurrentUser } from "@/lib/session";
import {
  MICROCOPY_HEALTH,
  getOrgHealthSummaries,
  isLocalProbeSite,
} from "@/lib/health";
import {
  buildSiteHealthHomeRow,
  computeObservationFreshness,
  MICROCOPY_HEALTH_HOME,
} from "@/lib/health-home-summary";
import { OpenIncidentNotesSummaryBlock } from "@/components/OpenIncidentNotesSummary";
import {
  ObservationFreshnessBadge,
  SiteHealthHomeSummary,
  UnclassifiedHealthBadge,
} from "@/components/SiteHealthHomeSummary";
import { SiteAlertMutedBadge } from "@/components/SiteAlertMutePanel";
import { SiteUnreadAlertsBadge } from "@/components/SiteUnreadAlertsBadge";
import {
  SitesHealthFilter,
  SitesHealthFilterItem,
} from "@/components/SitesHealthFilter";
import { ensureLocalProbeSiteAction } from "@/lib/health-actions";
import {
  getOpenIncidentNotesSummaries,
  type OpenIncidentNotesSummary,
  type OpenIncidentRef,
} from "@/lib/incident-manual-notes";
import {
  MICROCOPY_ALERTS,
  buildAvisosHref,
  countUnreadAlertsBySiteIds,
  listMutedSiteIdsForUser,
  siteListAlertsLinkLabel,
} from "@/lib/alerts";
import { MICROCOPY_PLAN } from "@/lib/plans";
import { getOrgSiteStats, listSitesForOrg, MICROCOPY } from "@/lib/sites";
import { sortSitesByHealthFailureFirst } from "@/lib/sites-health-filter";
import { MICROCOPY_SITES_LIST_EXPORT } from "@/lib/sites-list-export";
import {
  MICROCOPY_COMPARE,
  canShowCompareShortcut,
} from "@/lib/health-site-compare";

export const metadata: Metadata = {
  robots: { index: false, follow: false },
};

export default async function SitesPage({
  params,
  searchParams,
}: {
  params: Promise<{ orgId: string }>;
  searchParams: Promise<{ ok?: string }>;
}) {
  const { orgId } = await params;
  const query = await searchParams;
  const user = await getCurrentUser();
  if (!user) {
    redirect("/login");
  }

  let membership;
  try {
    membership = await requireMembership(user.id, orgId);
  } catch {
    redirect("/organizacao");
  }

  await setActiveOrganization(orgId);

  let sites: Awaited<ReturnType<typeof listSitesForOrg>> = [];
  let stats: Awaited<ReturnType<typeof getOrgSiteStats>> | null = null;
  let healthMap: Awaited<ReturnType<typeof getOrgHealthSummaries>> = new Map();
  let mutedSiteIds = new Set<string>();
  let unreadBySite = new Map<string, number>();
  let onboarding: OnboardingView = onboardingUnavailable();
  let sitesLoadFailed = false;

  try {
    const loaded = await Promise.all([
      listSitesForOrg(user.id, orgId),
      getOrgSiteStats(orgId),
      getOrgHealthSummaries(user.id, orgId),
    ]);
    sites = loaded[0];
    stats = loaded[1];
    healthMap = loaded[2];
    const siteById = new Map(sites.map((site) => [site.id, site]));
    sites = sortSitesByHealthFailureFirst(
      sites.map((site) => {
        const health = healthMap.get(site.id);
        const homeRow = health ? buildSiteHealthHomeRow(health) : null;
        return {
          siteId: site.id,
          classificationCode: homeRow?.classificationCode ?? null,
        };
      }),
    ).map((entry) => siteById.get(entry.siteId)!);
    const listSiteIds = sites.map((s) => s.id);
    const [muted, unread] = await Promise.all([
      listMutedSiteIdsForUser(user.id, orgId, listSiteIds),
      countUnreadAlertsBySiteIds(user.id, orgId, listSiteIds),
    ]);
    mutedSiteIds = muted;
    unreadBySite = unread;
    onboarding = deriveOnboardingProgress({
      organizationCount: 1,
      siteCount: sites.length,
    });
  } catch {
    sitesLoadFailed = true;
    onboarding = onboardingUnavailable();
  }

  const hasLocalProbe = sites.some((s) => isLocalProbeSite(s));

  const openIncidentRefs: OpenIncidentRef[] = [];
  if (!sitesLoadFailed) {
    for (const site of sites) {
      const health = healthMap.get(site.id);
      const open = health ? buildSiteHealthHomeRow(health).openIncident : null;
      if (open) {
        openIncidentRefs.push({ siteId: site.id, incidentId: open.id });
      }
    }
  }

  let notesByIncident = new Map<string, OpenIncidentNotesSummary>();
  if (openIncidentRefs.length > 0) {
    try {
      notesByIncident = await getOpenIncidentNotesSummaries(
        user.id,
        orgId,
        openIncidentRefs,
      );
    } catch {
      notesByIncident = new Map(
        openIncidentRefs.map((r) => [
          r.incidentId,
          { status: "UNAVAILABLE" as const },
        ]),
      );
    }
  }

  const successMessage =
    query.ok === "created"
      ? MICROCOPY.successCreate
      : query.ok === "updated"
        ? MICROCOPY.successUpdate
        : query.ok === "deactivated"
          ? MICROCOPY.successDeactivate
          : query.ok === "reactivated"
            ? "Site reativado."
            : query.ok === "auth_requested"
              ? MICROCOPY.successAuthRequest
              : query.ok === "auth_approved"
                ? MICROCOPY.successAuthApprove
                : query.ok === "auth_rejected"
                  ? MICROCOPY.successAuthReject
                  : query.ok === "auth_revoked"
                    ? MICROCOPY.successAuthRevoke
                    : null;

  return (
    <>
      <OrgAppHeader
        email={user.email}
        userId={user.id}
        organizationName={membership.organization.name}
        organizationId={orgId}
      />
      <main id="conteudo-principal" className="container page">
        <div className="page-head">
          <div>
            <h1>Seus sites</h1>
            <p className="counter">
              {stats
                ? `${stats.activeCount} de ${stats.maxSites} sites ativos${
                    stats.planCode ? ` · plano ${stats.planCode}` : ""
                  }`
                : "—"}
            </p>
          </div>
          <div className="actions">
            {!sitesLoadFailed && canShowCompareShortcut(sites) ? (
              <Link
                className="btn btn-secondary"
                href={`/org/${orgId}/sites/comparar`}
              >
                {MICROCOPY_COMPARE.openLink}
              </Link>
            ) : null}
            {!sitesLoadFailed ? (
              <Link
                className="btn btn-secondary"
                href={`/org/${orgId}/sites/csv`}
              >
                {MICROCOPY_SITES_LIST_EXPORT.download}
              </Link>
            ) : null}
            <Link
              className="btn btn-secondary"
              href={`/org/${orgId}/relatorio`}
            >
              Relatório CSV
            </Link>
            <Link
              className="btn btn-secondary"
              href={`/org/${orgId}/jornada-mvp`}
            >
              Jornada MVP
            </Link>
            <Link className="btn btn-secondary" href={`/org/${orgId}/plano`}>
              Plano
            </Link>
            {stats?.atLimit ? (
              <button
                type="button"
                className="btn btn-primary"
                disabled
                title="Limite de sites do plano atingido"
              >
                Adicionar site
              </button>
            ) : (
              <Link className="btn btn-primary" href={`/org/${orgId}/sites/novo`}>
                Adicionar site
              </Link>
            )}
            <Link className="btn btn-secondary" href="/organizacao">
              Trocar organização
            </Link>
          </div>
        </div>

        {!sitesLoadFailed && !canShowCompareShortcut(sites) ? (
          <p className="hint" role="note" style={{ marginTop: "0.35rem" }}>
            {MICROCOPY_COMPARE.headerNeedTwo}
          </p>
        ) : null}

        {!sitesLoadFailed ? (
          <p className="hint" role="note" style={{ marginTop: "0.35rem" }}>
            {MICROCOPY_SITES_LIST_EXPORT.hint}
          </p>
        ) : null}

        <OnboardingChecklist
          view={onboarding}
          organizationId={orgId}
          retryHref={`/org/${orgId}/sites`}
        />

        {successMessage ? (
          <div className="alert alert-success" role="status">
            {successMessage}
          </div>
        ) : null}

        <div className="alert" role="status">
          <strong>{MICROCOPY_HEALTH.syntheticBadge}.</strong>{" "}
          {MICROCOPY_HEALTH.noExternal}{" "}
          <strong>{MICROCOPY_HEALTH.localBadge}</strong> disponível no registro
          de teste 127.0.0.1 — {MICROCOPY_HEALTH.localLimitations}
        </div>

        {!sitesLoadFailed && sites.length > 0 ? (
          <p className="hint" role="note">
            <strong>{MICROCOPY_HEALTH_HOME.title}.</strong>{" "}
            {MICROCOPY_HEALTH_HOME.hint}
          </p>
        ) : null}

        {!sitesLoadFailed && !hasLocalProbe ? (
          <form
            action={ensureLocalProbeSiteAction.bind(null, orgId)}
            style={{ marginBottom: "1rem" }}
          >
            <button type="submit" className="btn btn-secondary">
              Preparar registro de observação local
            </button>
          </form>
        ) : null}

        {stats?.overLimit ? (
          <div className="alert alert-warning" role="status">
            {MICROCOPY_PLAN.overLimit}
          </div>
        ) : stats?.atLimit ? (
          <div className="alert alert-warning" role="status">
            {MICROCOPY.limit}
          </div>
        ) : null}

        {sitesLoadFailed ? null : sites.length === 0 ? (
          <div className="empty-state" role="status">
            <p>{MICROCOPY_ONBOARDING.emptyNoSite}</p>
            <div className="stack-actions">
              <Link className="btn btn-primary" href={`/org/${orgId}/sites/novo`}>
                Adicionar site
              </Link>
            </div>
          </div>
        ) : (
          <SitesHealthFilter
            organizationId={orgId}
            entries={sites.map((site) => {
              const health = healthMap.get(site.id);
              const homeRow = health
                ? buildSiteHealthHomeRow(health)
                : null;
              return {
                siteId: site.id,
                classificationCode: homeRow?.classificationCode ?? null,
                name: site.name,
                freshnessKind: homeRow
                  ? homeRow.freshness.kind
                  : computeObservationFreshness(null).kind,
              };
            })}
          >
            {sites.map((site) => {
              const statusLabel = site.active
                ? authorizationStatusLabel(site)
                : "Desativado — não conta no limite de ativos";
              const health = healthMap.get(site.id);
              const homeRow = health
                ? buildSiteHealthHomeRow(health)
                : null;
              return (
                <SitesHealthFilterItem key={site.id} siteId={site.id}>
                  <article className="site-item">
                    <div className="site-meta">
                      <h2>{site.name}</h2>
                      <p>{site.urlDisplay}</p>
                      <p className={`badge ${site.active ? "" : "inactive"}`}>
                        {statusLabel}
                      </p>
                      {mutedSiteIds.has(site.id) ? (
                        <SiteAlertMutedBadge />
                      ) : null}
                      <SiteUnreadAlertsBadge
                        count={unreadBySite.get(site.id) ?? 0}
                      />
                      {homeRow ? (
                        <SiteHealthHomeSummary row={homeRow} />
                      ) : (
                        <>
                          <UnclassifiedHealthBadge />
                          <ObservationFreshnessBadge
                            freshness={computeObservationFreshness(null)}
                          />
                          <p className="hint">{MICROCOPY_HEALTH.empty}</p>
                        </>
                      )}
                      {homeRow?.openIncident ? (
                        <OpenIncidentNotesSummaryBlock
                          summary={notesByIncident.get(
                            homeRow.openIncident.id,
                          )}
                        />
                      ) : null}
                      {site.active ? (
                        <p className="hint">{MICROCOPY.statusComplement}</p>
                      ) : null}
                    </div>
                    <div className="actions">
                      <Link
                        className="btn btn-secondary"
                        href={buildAvisosHref(orgId, { siteId: site.id })}
                        aria-label={siteListAlertsLinkLabel(site.name)}
                      >
                        {MICROCOPY_ALERTS.siteListAlertsLink}
                      </Link>
                      <Link
                        className="btn btn-secondary"
                        href={`/org/${orgId}/sites/${site.id}`}
                      >
                        {MICROCOPY_AUTH.viewDetails}
                      </Link>
                      {site.active && canRequestValidation(site) ? (
                        <Link
                          className="btn btn-primary"
                          href={`/org/${orgId}/sites/${site.id}`}
                        >
                          {MICROCOPY_AUTH.requestAction}
                        </Link>
                      ) : null}
                      <Link
                        className="btn btn-secondary"
                        href={`/org/${orgId}/sites/${site.id}/editar`}
                      >
                        Editar
                      </Link>
                      {site.active ? (
                        <ConfirmDeactivateButton
                          organizationId={orgId}
                          siteId={site.id}
                        />
                      ) : (
                        <ReactivateButton
                          organizationId={orgId}
                          siteId={site.id}
                          disabled={stats?.atLimit}
                        />
                      )}
                    </div>
                  </article>
                </SitesHealthFilterItem>
              );
            })}
          </SitesHealthFilter>
        )}
      </main>
    </>
  );
}
