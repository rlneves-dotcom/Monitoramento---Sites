import Link from "next/link";
import { Suspense } from "react";
import { redirect } from "next/navigation";
import type { Metadata } from "next";
import { AlertFalsePositiveSeal } from "@/components/AlertFalsePositiveSeal";
import { AlertMarkFalsePositiveButton } from "@/components/AlertMarkFalsePositiveButton";
import { AlertMarkReadButton } from "@/components/AlertMarkReadButton";
import { AlertPreferenceHistoryPanel } from "@/components/AlertPreferenceHistoryPanel";
import { AlertPreferencesForm } from "@/components/AlertPreferencesForm";
import { AlertPrefsSectionHeading } from "@/components/AlertPrefsSectionHeading";
import { AlertReadFilterSessionSync } from "@/components/AlertReadFilterSessionSync";
import { AlertKindFilterSessionSync } from "@/components/AlertKindFilterSessionSync";
import {
  AlertKindFilterClearLink,
  AlertSiteFilterClearLink,
  AlertSiteFilterForm,
  AlertSiteFilterSessionSync,
} from "@/components/AlertSiteFilterSessionSync";
import { OrgAppHeader } from "@/components/OrgAppHeader";
import {
  MICROCOPY_ALERTS,
  alertKindLabel,
  alertPrefsSectionHref,
  alertSiteContextHref,
  buildAvisosCsvHref,
  buildAvisosHref,
  formatAvisosFilterCount,
  getAlertPreferences,
  isAlertFalsePositive,
  kindFilterActiveLabel,
  kindFilterActiveLinkProps,
  listAlertPreferenceHistory,
  listAlertsForUser,
  parseAlertKindFilter,
  readFilterActiveLinkProps,
  resolveAlertSiteScope,
  siteFilterActiveLabel,
  type AlertReadFilter,
} from "@/lib/alerts";
import { requireMembership } from "@/lib/org";
import { setActiveOrganization } from "@/lib/org-actions";
import { getCurrentUser } from "@/lib/session";
import { listSitesForOrg } from "@/lib/sites";

export const metadata: Metadata = {
  robots: { index: false, follow: false },
};

export default async function AvisosPage({
  params,
  searchParams,
}: {
  params: Promise<{ orgId: string }>;
  searchParams: Promise<{
    ok?: string;
    filtro?: string;
    siteId?: string;
    tipo?: string;
  }>;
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
  const filter: AlertReadFilter =
    query.filtro === "unread" || query.filtro === "read"
      ? query.filtro
      : "all";
  const kindFilter = parseAlertKindFilter(query.tipo);

  const sites = await listSitesForOrg(user.id, orgId);
  const siteScope = resolveAlertSiteScope(query.siteId, sites);
  const activeSiteId =
    siteScope.kind === "site" ? siteScope.siteId : null;

  const [alerts, prefs, prefsHistory] = await Promise.all([
    siteScope.kind === "empty"
      ? Promise.resolve([])
      : listAlertsForUser(user.id, orgId, filter, {
          siteId: activeSiteId,
          kind: kindFilter,
        }),
    getAlertPreferences(user.id, orgId),
    listAlertPreferenceHistory(user.id, orgId),
  ]);

  const success =
    query.ok === "read"
      ? MICROCOPY_ALERTS.markedRead
      : query.ok === "prefs"
        ? MICROCOPY_ALERTS.prefsSaved
        : query.ok === "fp"
          ? MICROCOPY_ALERTS.markedFalsePositive
          : null;

  const activeSiteFilterLabel =
    siteScope.kind === "site"
      ? (() => {
          const filtered = sites.find((s) => s.id === siteScope.siteId);
          return filtered
            ? siteFilterActiveLabel(filtered.name, filtered.active)
            : null;
        })()
      : null;
  const activeKindFilterLabel = kindFilterActiveLabel(kindFilter);
  const hasActiveFilters =
    filter !== "all" || activeSiteId != null || kindFilter !== "all";
  const csvHref = buildAvisosCsvHref(orgId, {
    filtro: filter,
    siteId: activeSiteId,
    tipo: kindFilter,
  });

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
            <h1>Avisos</h1>
            <p className="counter">{MICROCOPY_ALERTS.channelNote}</p>
          </div>
          <div className="actions">
            <a className="btn btn-secondary" href={alertPrefsSectionHref()}>
              {MICROCOPY_ALERTS.prefsShortcutLabel}
            </a>
            <a className="btn btn-secondary" href={csvHref}>
              {MICROCOPY_ALERTS.exportCsvLabel}
            </a>
            <Link className="btn btn-secondary" href={`/org/${orgId}/sites`}>
              Sites
            </Link>
          </div>
        </div>

        <div className="alert" role="status">
          <strong>{MICROCOPY_ALERTS.syntheticBadge}.</strong>{" "}
          {MICROCOPY_ALERTS.channelNote}
        </div>

        <p className="hint" role="note">
          <strong>{MICROCOPY_ALERTS.groupedTitle}.</strong>{" "}
          {MICROCOPY_ALERTS.groupedHint}
        </p>
        <p className="hint" role="note">
          {MICROCOPY_ALERTS.exportCsvHint}
        </p>

        {success ? (
          <div className="alert alert-success" role="status">
            {success}
          </div>
        ) : null}

        <AlertSiteFilterForm
          organizationId={orgId}
          action={`/org/${orgId}/avisos`}
          style={{ marginBottom: "1rem" }}
          aria-label={MICROCOPY_ALERTS.siteFilterLabel}
        >
          {filter !== "all" ? (
            <input type="hidden" name="filtro" value={filter} />
          ) : null}
          {kindFilter !== "all" ? (
            <input type="hidden" name="tipo" value={kindFilter} />
          ) : null}
          <label className="hint" htmlFor="avisos-siteId">
            {MICROCOPY_ALERTS.siteFilterLabel}
          </label>{" "}
          <select
            id="avisos-siteId"
            name="siteId"
            defaultValue={activeSiteId ?? ""}
            className="input"
          >
            <option value="">{MICROCOPY_ALERTS.siteFilterAll}</option>
            {sites.map((s) => (
              <option key={s.id} value={s.id}>
                {s.name}
                {!s.active ? " (inativo)" : ""}
              </option>
            ))}
          </select>{" "}
          <button type="submit" className="btn btn-secondary">
            {MICROCOPY_ALERTS.siteFilterApply}
          </button>
          {activeSiteId || siteScope.kind === "empty" ? (
            <>
              {" "}
              <AlertSiteFilterClearLink
                organizationId={orgId}
                filtro={filter}
                tipo={kindFilter}
                className="btn btn-secondary"
              >
                {MICROCOPY_ALERTS.siteFilterClear}
              </AlertSiteFilterClearLink>
            </>
          ) : null}
          {activeSiteFilterLabel ? (
            <p
              className="hint"
              role="status"
              aria-live="polite"
              style={{ margin: "0.5rem 0 0" }}
            >
              {activeSiteFilterLabel}
            </p>
          ) : null}
        </AlertSiteFilterForm>

        <Suspense fallback={null}>
          <AlertReadFilterSessionSync organizationId={orgId} />
          <AlertSiteFilterSessionSync
            organizationId={orgId}
            allowedSiteIds={sites.map((s) => s.id)}
          />
          <AlertKindFilterSessionSync organizationId={orgId} />
        </Suspense>

        <p className="actions" style={{ marginBottom: "0.5rem" }}>
          <Link
            href={buildAvisosHref(orgId, {
              filtro: "all",
              siteId: activeSiteId,
              tipo: kindFilter,
            })}
            {...readFilterActiveLinkProps(filter, "all")}
          >
            Todos
          </Link>
          {" · "}
          <Link
            href={buildAvisosHref(orgId, {
              filtro: "unread",
              siteId: activeSiteId,
              tipo: kindFilter,
            })}
            {...readFilterActiveLinkProps(filter, "unread")}
          >
            Não lidos
          </Link>
          {" · "}
          <Link
            href={buildAvisosHref(orgId, {
              filtro: "read",
              siteId: activeSiteId,
              tipo: kindFilter,
            })}
            {...readFilterActiveLinkProps(filter, "read")}
          >
            Lidos
          </Link>
        </p>

        <p
          className="actions"
          style={{ marginBottom: "1rem" }}
          aria-label={MICROCOPY_ALERTS.kindFilterLabel}
        >
          <Link
            href={buildAvisosHref(orgId, {
              filtro: filter,
              siteId: activeSiteId,
              tipo: "all",
            })}
            {...kindFilterActiveLinkProps(kindFilter, "all")}
          >
            {MICROCOPY_ALERTS.kindFilterAll}
          </Link>
          {" · "}
          <Link
            href={buildAvisosHref(orgId, {
              filtro: filter,
              siteId: activeSiteId,
              tipo: "confirmed",
            })}
            {...kindFilterActiveLinkProps(kindFilter, "confirmed")}
          >
            {MICROCOPY_ALERTS.kindFilterConfirmed}
          </Link>
          {" · "}
          <Link
            href={buildAvisosHref(orgId, {
              filtro: filter,
              siteId: activeSiteId,
              tipo: "recovered",
            })}
            {...kindFilterActiveLinkProps(kindFilter, "recovered")}
          >
            {MICROCOPY_ALERTS.kindFilterRecovered}
          </Link>
          {kindFilter !== "all" ? (
            <>
              {" · "}
              <AlertKindFilterClearLink
                organizationId={orgId}
                filtro={filter}
                siteId={activeSiteId}
              >
                {MICROCOPY_ALERTS.kindFilterClear}
              </AlertKindFilterClearLink>
            </>
          ) : null}
          {hasActiveFilters ? (
            <>
              {" · "}
              <AlertSiteFilterClearLink
                organizationId={orgId}
                filtro="all"
                tipo="all"
                clearAll
              >
                {MICROCOPY_ALERTS.clearAllFilters}
              </AlertSiteFilterClearLink>
            </>
          ) : null}
        </p>

        {activeKindFilterLabel ? (
          <p
            className="hint"
            role="status"
            aria-live="polite"
            style={{ marginBottom: "0.5rem" }}
          >
            {activeKindFilterLabel}
          </p>
        ) : null}

        <p className="hint" role="status" style={{ marginBottom: "1rem" }}>
          {formatAvisosFilterCount(alerts.length)}
        </p>

        <section aria-label="Lista de avisos" className="site-list">
          {alerts.length === 0 ? (
            <p className="hint">{MICROCOPY_ALERTS.empty}</p>
          ) : (
            alerts.map((a) => (
              <article key={a.id} className="site-item">
                <div className="site-meta">
                  <h2>{alertKindLabel(a.kind)}</h2>
                  <p className="hint">
                    {a.createdAt.toLocaleString("pt-BR", {
                      timeZone: "America/Sao_Paulo",
                    })}{" "}
                    (America/Sao_Paulo) · {a.source}
                    {a.readAt ? " · lido" : " · não lido"}
                    {a.groupedCount > 1
                      ? ` · ${MICROCOPY_ALERTS.groupedTitle}: ${a.groupedCount}`
                      : ""}
                  </p>
                  {isAlertFalsePositive(a) ? <AlertFalsePositiveSeal /> : null}
                  <p className="hint">
                    Sem causa raiz atribuída — apenas o marco do incidente
                    sintético.
                  </p>
                  {a.groupedCount > 1 ? (
                    <p className="hint">{MICROCOPY_ALERTS.groupedHint}</p>
                  ) : null}
                </div>
                <div className="actions">
                  {a.siteId ? (
                    <Link
                      className="btn btn-secondary"
                      href={alertSiteContextHref(orgId, a.siteId)}
                    >
                      {MICROCOPY_ALERTS.siteContextShortcutLabel}
                    </Link>
                  ) : null}
                  {!a.readAt ? (
                    <AlertMarkReadButton
                      organizationId={orgId}
                      alertId={a.id}
                    />
                  ) : null}
                  {!a.falsePositiveAt ? (
                    <AlertMarkFalsePositiveButton
                      organizationId={orgId}
                      alertId={a.id}
                    />
                  ) : null}
                </div>
              </article>
            ))
          )}
        </section>

        <section style={{ marginTop: "2rem" }} aria-label="Preferências">
          <AlertPrefsSectionHeading>
            {MICROCOPY_ALERTS.prefsShortcutLabel}
          </AlertPrefsSectionHeading>
          <p className="hint">{MICROCOPY_ALERTS.channelNote}</p>
          <AlertPreferencesForm
            organizationId={orgId}
            notifyConfirmed={prefs.notifyConfirmed}
            notifyRecovered={prefs.notifyRecovered}
          />
          <AlertPreferenceHistoryPanel
            organizationId={orgId}
            history={prefsHistory}
          />
        </section>
      </main>
    </>
  );
}
