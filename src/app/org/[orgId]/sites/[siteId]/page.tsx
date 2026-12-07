import Link from "next/link";
import { redirect } from "next/navigation";
import type { Metadata } from "next";
import { OrgAppHeader } from "@/components/OrgAppHeader";
import { AuthorizationActions } from "@/components/AuthorizationActions";
import { PilotValidationPanel } from "@/components/PilotValidationPanel";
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
import { ObserveLocalButton } from "@/components/ObserveLocalButton";
import { KeywordIntegrityPanel } from "@/components/KeywordIntegrityPanel";
import { LocalProbeSchedulePanel } from "@/components/LocalProbeSchedulePanel";
import { ScheduleTaskHistoryPanel } from "@/components/ScheduleTaskHistoryPanel";
import { SyntheticCommercePanel } from "@/components/SyntheticCommercePanel";
import { IncidentEvidencePanel } from "@/components/IncidentEvidencePanel";
import { LocalConnectorInventoryPanel } from "@/components/LocalConnectorInventoryPanel";
import { SiteAlertMutePanel } from "@/components/SiteAlertMutePanel";
import { isOrgAdministrator } from "@/lib/managerial-report";
import { getLocalConnectorInventoryForSite } from "@/lib/local-connector-inventory";
import { VersionDeployContextPanel } from "@/components/VersionDeployContextPanel";
import { AppLogImportPanel } from "@/components/AppLogImportPanel";
import { DiagnosticPanel } from "@/components/DiagnosticPanel";
import {
  MICROCOPY_ALERTS,
  getSiteAlertMute,
  isAvisosSiteReturnRequest,
  siteAlertMuteFlash,
} from "@/lib/alerts";
import { incidentNoteFlash } from "@/lib/incident-manual-notes-actions";
import { MaintenanceRecommendationPanel } from "@/components/MaintenanceRecommendationPanel";
import { MaintenanceWindowsPanel } from "@/components/MaintenanceWindowsPanel";
import { RecoveryHistoryPanel } from "@/components/RecoveryHistoryPanel";
import { SiteAvailabilityMetricsPanel } from "@/components/SiteAvailabilityMetrics";
import { getSiteAvailabilityMetrics } from "@/lib/availability-metrics";
import { getExperiencePerformanceView } from "@/lib/experience-performance";
import {
  MICROCOPY_HEALTH,
  classificationLabel,
  classificationTone,
  getSiteHealthSummary,
  isLocalProbeSite,
  listIncidentsForSite,
  listObservationsForSite,
  localObservationFlash,
} from "@/lib/health";
import {
  getKeywordExpectation,
  listFixturesForSite,
  listKeywordResults,
} from "@/lib/keyword-integrity";
import {
  listJourneysForSite,
  listStepResultsForSite,
} from "@/lib/synthetic-commerce";
import { listActiveEvidenceForSite } from "@/lib/incident-evidence";
import { listActiveVersionDeploysForSite } from "@/lib/version-deploy-context";
import { listActiveAppLogBatchesForSite } from "@/lib/app-log-import";
import {
  listMaintenanceWindowsForSite,
  MICROCOPY_MAINTENANCE,
} from "@/lib/maintenance";
import { listRecommendationsForSite } from "@/lib/maintenance-recommendation";
import {
  listRecoveryHistoryForSite,
  parseRecoveryLimit,
} from "@/lib/recovery-history";
import {
  getOrCreateLocalProbeSchedule,
  tickLocalProbeSchedule,
} from "@/lib/local-probe-schedule";
import { getLatestScheduleHistoryView } from "@/lib/schedule-task-history";
import { setActiveOrganization } from "@/lib/org-actions";
import { getPilotValidationView } from "@/lib/pilot-validation";
import { getCurrentUser } from "@/lib/session";
import { MICROCOPY } from "@/lib/sites";
import { prisma } from "@/lib/db";

export const metadata: Metadata = {
  robots: { index: false, follow: false },
};

export default async function SiteDetailPage({
  params,
  searchParams,
}: {
  params: Promise<{ orgId: string; siteId: string }>;
  searchParams: Promise<{
    ok?: string;
    err?: string;
    diagIncident?: string;
    recoveryLimit?: string;
    from?: string;
  }>;
}) {
  const { orgId, siteId } = await params;
  const sp = await searchParams;
  const fromAvisos = isAvisosSiteReturnRequest(sp.from);
  const recoveryLimit = parseRecoveryLimit(sp.recoveryLimit);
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
  const localProbe = isLocalProbeSite(site);
  const flashOk =
    localObservationFlash(sp.ok) ??
    incidentNoteFlash(sp.ok) ??
    siteAlertMuteFlash(sp.ok);
  const siteMute = await getSiteAlertMute(user.id, orgId, siteId).catch(() => ({
    muted: false,
  }));

  const orgName =
    (
      await prisma.organization.findUnique({
        where: { id: orgId },
        select: { name: true },
      })
    )?.name ?? "Organização";

  let localSchedule = null;
  if (localProbe) {
    try {
      await tickLocalProbeSchedule(user.id, orgId, siteId);
    } catch {
      // falha operacional fica em lastErrorCode / flash; página continua
    }
    localSchedule = await getOrCreateLocalProbeSchedule(
      user.id,
      orgId,
      siteId,
    );
  }

  const [
    health,
    observations,
    incidents,
    metrics,
    experience,
    maintenanceWindows,
    keywordExpectation,
    keywordFixtures,
    keywordResults,
    commerceJourneys,
    commerceResults,
    incidentEvidences,
    versionDeploys,
    appLogBatches,
    scheduleHistory,
    maintenanceRecommendations,
    recoveryHistory,
  ] = await Promise.all([
    getSiteHealthSummary(user.id, orgId, site),
    listObservationsForSite(user.id, orgId, siteId),
    listIncidentsForSite(user.id, orgId, siteId),
    getSiteAvailabilityMetrics(user.id, orgId, siteId),
    getExperiencePerformanceView(user.id, orgId, siteId).catch(() => null),
    listMaintenanceWindowsForSite(user.id, orgId, siteId),
    getKeywordExpectation(user.id, orgId, siteId),
    listFixturesForSite(user.id, orgId, siteId),
    listKeywordResults(user.id, orgId, siteId),
    listJourneysForSite(user.id, orgId, siteId).catch(() => []),
    listStepResultsForSite(user.id, orgId, siteId).catch(() => []),
    listActiveEvidenceForSite(user.id, orgId, siteId).catch(() => []),
    listActiveVersionDeploysForSite(user.id, orgId, siteId).catch(() => []),
    listActiveAppLogBatchesForSite(user.id, orgId, siteId).catch(() => []),
    localProbe
      ? getLatestScheduleHistoryView(user.id, orgId, siteId)
      : Promise.resolve({ schedule: null, live: null, signals: [] }),
    listRecommendationsForSite(user.id, orgId, siteId).catch(() => []),
    listRecoveryHistoryForSite(user.id, orgId, siteId, {
      limit: recoveryLimit,
    }).catch(() => ({
      items: [],
      total: 0,
      limit: recoveryLimit,
      hasMore: false,
    })),
  ]);

  const pilotValidation = await getPilotValidationView(
    user.id,
    orgId,
    siteId,
  ).catch(() => null);

  const isAdmin = isOrgAdministrator(membership.role);
  const connectorInventory = isAdmin
    ? await getLocalConnectorInventoryForSite(user.id, orgId, siteId).catch(
        () => null,
      )
    : null;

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
      <OrgAppHeader
        email={user.email}
        userId={user.id}
        organizationName={orgName}
        organizationId={orgId}
      />
      <main id="conteudo-principal" className="container page">
        <div className="page-head">
          <div>
            <h1>{site.name}</h1>
            <p className="counter">{site.urlDisplay}</p>
          </div>
          <div className="actions">
            <Link
              className="btn btn-secondary"
              href={`/org/${orgId}/sites/${site.id}/relatorio`}
            >
              Relatório
            </Link>
            <Link
              className="btn btn-secondary"
              href={`/org/${orgId}/sites/${site.id}/editar`}
            >
              Editar
            </Link>
            {fromAvisos ? (
              <Link
                className="btn btn-secondary"
                href={`/org/${orgId}/avisos`}
              >
                {MICROCOPY_ALERTS.returnToAvisosLabel}
              </Link>
            ) : null}
            <Link className="btn btn-secondary" href={`/org/${orgId}/sites`}>
              Voltar
            </Link>
          </div>
        </div>

        {pilotValidation ? (
          <PilotValidationPanel view={pilotValidation} />
        ) : null}

        <SiteAlertMutePanel
          organizationId={orgId}
          siteId={site.id}
          muted={siteMute.muted}
        />

        <SiteAvailabilityMetricsPanel
          metrics={metrics}
          experience={experience}
        />

        <MaintenanceWindowsPanel
          organizationId={orgId}
          siteId={site.id}
          windows={maintenanceWindows}
          canManage={isReviewerRole(membership.role)}
        />

        <section className="form-panel" aria-label="Saúde do site" style={{ marginTop: "1rem" }}>
          {flashOk ? (
            <div className="alert alert-success" role="status">
              {flashOk}
            </div>
          ) : null}
          {sp.err ? (
            <div className="alert alert-error" role="alert">
              {sp.err}
            </div>
          ) : null}
          <p className="hint">
            {localProbe || health.latest?.source === "LOCAL" ? (
              <>
                <strong>{MICROCOPY_HEALTH.localBadge}.</strong>{" "}
                {MICROCOPY_HEALTH.localLimitations}
              </>
            ) : (
              <>
                <strong>{MICROCOPY_HEALTH.syntheticBadge}.</strong>{" "}
                {MICROCOPY_HEALTH.noExternal}
              </>
            )}
          </p>
          {localProbe && health.eligible ? (
            <div className="actions" style={{ marginBottom: "1rem" }}>
              <ObserveLocalButton organizationId={orgId} siteId={site.id} />
            </div>
          ) : null}
          {localProbe && localSchedule ? (
            <LocalProbeSchedulePanel
              organizationId={orgId}
              siteId={site.id}
              schedule={localSchedule}
            />
          ) : null}
          {localProbe ? (
            <ScheduleTaskHistoryPanel
              organizationId={orgId}
              siteId={site.id}
              schedule={scheduleHistory.schedule ?? localSchedule}
              live={scheduleHistory.live}
              signals={scheduleHistory.signals}
            />
          ) : null}

          <KeywordIntegrityPanel
            organizationId={orgId}
            siteId={site.id}
            expectation={keywordExpectation}
            fixtures={keywordFixtures}
            results={keywordResults}
          />
          <SyntheticCommercePanel
            organizationId={orgId}
            siteId={site.id}
            journeys={commerceJourneys}
            results={commerceResults}
          />
          <DiagnosticPanel
            organizationId={orgId}
            siteId={site.id}
            userId={user.id}
            incidents={incidents}
            observations={observations}
            evidences={incidentEvidences}
            deploys={versionDeploys}
            selectedIncidentId={sp.diagIncident}
          />
          <MaintenanceRecommendationPanel
            organizationId={orgId}
            siteId={site.id}
            incidents={incidents}
            recommendations={maintenanceRecommendations}
            canReview={isReviewerRole(membership.role)}
          />
          <RecoveryHistoryPanel
            organizationId={orgId}
            siteId={site.id}
            page={recoveryHistory}
          />
          {connectorInventory ? (
            <LocalConnectorInventoryPanel items={connectorInventory} />
          ) : null}
          <IncidentEvidencePanel
            organizationId={orgId}
            siteId={site.id}
            incidents={incidents}
            evidences={incidentEvidences}
            canExport={isAdmin}
          />
          <VersionDeployContextPanel
            organizationId={orgId}
            siteId={site.id}
            records={versionDeploys}
            incidents={incidents}
          />
          <AppLogImportPanel
            organizationId={orgId}
            siteId={site.id}
            batches={appLogBatches}
          />
          {!health.eligible ? (
            <div className="alert alert-warning" role="status">
              {MICROCOPY_HEALTH.notEligible}
            </div>
          ) : null}
          {health.latest ? (
            <>
              <p
                className={`health-pill health-${classificationTone(health.latest.classification)}`}
              >
                Estado: {classificationLabel(health.latest.classification)}
              </p>
              <p>
                <strong>Última observação:</strong>{" "}
                {health.latest.observedAt.toLocaleString("pt-BR", {
                  timeZone: "America/Sao_Paulo",
                })}{" "}
                (America/Sao_Paulo)
              </p>
              {health.latest.durationMs != null ? (
                <p>
                  <strong>Duração:</strong> {health.latest.durationMs} ms
                </p>
              ) : null}
              {health.latest.note ? (
                <p className="hint">{health.latest.note}</p>
              ) : null}
            </>
          ) : (
            <p className="hint" role="status">
              {MICROCOPY_HEALTH.empty}
            </p>
          )}

          <h2 style={{ fontSize: "1.1rem", marginTop: "1.25rem" }}>
            Histórico de observações
          </h2>
          {observations.length === 0 ? (
            <p className="hint">{MICROCOPY_HEALTH.empty}</p>
          ) : (
            <ol className="timeline">
              {observations.map((o) => (
                <li key={o.id}>
                  <time dateTime={o.observedAt.toISOString()}>
                    {o.observedAt.toLocaleString("pt-BR", {
                      timeZone: "America/Sao_Paulo",
                    })}
                  </time>
                  <span
                    className={`health-pill health-${classificationTone(o.classification)}`}
                  >
                    {classificationLabel(o.classification)} · {o.availabilityResult} ·{" "}
                    {o.source}
                    {o.inMaintenance
                      ? ` · ${MICROCOPY_MAINTENANCE.inMaintenanceBadge}`
                      : ""}
                  </span>
                  {o.note ? <p className="hint">{o.note}</p> : null}
                </li>
              ))}
            </ol>
          )}

          <h2 style={{ fontSize: "1.1rem", marginTop: "1.25rem" }}>
            Incidentes
          </h2>
          {incidents.length === 0 ? (
            <p className="hint">Nenhum incidente registrado.</p>
          ) : (
            <ol className="timeline">
              {incidents.map((inc) => (
                <li key={inc.id}>
                  <p>
                    <strong>{inc.condition}</strong> — {inc.status}
                  </p>
                  <p className="hint">
                    Início:{" "}
                    {inc.startedAt.toLocaleString("pt-BR", {
                      timeZone: "America/Sao_Paulo",
                    })}
                    {inc.confirmedAt
                      ? ` · Confirmação: ${inc.confirmedAt.toLocaleString("pt-BR", { timeZone: "America/Sao_Paulo" })}`
                      : ""}
                    {inc.recoveredAt
                      ? ` · Recuperação: ${inc.recoveredAt.toLocaleString("pt-BR", { timeZone: "America/Sao_Paulo" })}`
                      : ""}
                  </p>
                  {inc.uncertaintyNote ? (
                    <p className="hint">{inc.uncertaintyNote}</p>
                  ) : null}
                </li>
              ))}
            </ol>
          )}
        </section>

        <section className="form-panel" style={{ marginTop: "1rem" }}>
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
