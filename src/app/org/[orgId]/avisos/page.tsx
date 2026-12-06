import Link from "next/link";
import { redirect } from "next/navigation";
import type { Metadata } from "next";
import { AlertMarkReadButton } from "@/components/AlertMarkReadButton";
import { AlertPreferencesForm } from "@/components/AlertPreferencesForm";
import { OrgAppHeader } from "@/components/OrgAppHeader";
import {
  MICROCOPY_ALERTS,
  alertKindLabel,
  getAlertPreferences,
  listAlertsForUser,
} from "@/lib/alerts";
import { requireMembership } from "@/lib/org";
import { setActiveOrganization } from "@/lib/org-actions";
import { getCurrentUser } from "@/lib/session";

export const metadata: Metadata = {
  robots: { index: false, follow: false },
};

export default async function AvisosPage({
  params,
  searchParams,
}: {
  params: Promise<{ orgId: string }>;
  searchParams: Promise<{ ok?: string; filtro?: string }>;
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
  const filter =
    query.filtro === "unread" || query.filtro === "read"
      ? query.filtro
      : "all";
  const [alerts, prefs] = await Promise.all([
    listAlertsForUser(user.id, orgId, filter),
    getAlertPreferences(user.id, orgId),
  ]);

  const success =
    query.ok === "read"
      ? MICROCOPY_ALERTS.markedRead
      : query.ok === "prefs"
        ? MICROCOPY_ALERTS.prefsSaved
        : null;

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
            <h1>Avisos</h1>
            <p className="counter">{MICROCOPY_ALERTS.channelNote}</p>
          </div>
          <div className="actions">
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

        {success ? (
          <div className="alert alert-success" role="status">
            {success}
          </div>
        ) : null}

        <p className="actions" style={{ marginBottom: "1rem" }}>
          <Link href={`/org/${orgId}/avisos`}>Todos</Link>
          {" · "}
          <Link href={`/org/${orgId}/avisos?filtro=unread`}>Não lidos</Link>
          {" · "}
          <Link href={`/org/${orgId}/avisos?filtro=read`}>Lidos</Link>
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
                  <p className="hint">
                    Sem causa raiz atribuída — apenas o marco do incidente
                    sintético.
                  </p>
                  {a.groupedCount > 1 ? (
                    <p className="hint">{MICROCOPY_ALERTS.groupedHint}</p>
                  ) : null}
                </div>
                <div className="actions">
                  <Link
                    className="btn btn-secondary"
                    href={`/org/${orgId}/sites/${a.siteId}`}
                  >
                    Ver site
                  </Link>
                  {!a.readAt ? (
                    <AlertMarkReadButton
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
          <h2>Preferências de avisos</h2>
          <p className="hint">{MICROCOPY_ALERTS.channelNote}</p>
          <AlertPreferencesForm
            organizationId={orgId}
            notifyConfirmed={prefs.notifyConfirmed}
            notifyRecovered={prefs.notifyRecovered}
          />
        </section>
      </main>
    </>
  );
}
