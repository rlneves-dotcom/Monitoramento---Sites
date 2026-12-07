import { logoutAction } from "@/lib/auth-actions";
import { AppNavLinks } from "@/components/AppNavLinks";
import { SkipToContent } from "@/components/SkipToContent";
import type { UnreadAlertsView } from "@/lib/alerts";
import type { OpenIncidentsView } from "@/lib/open-incidents-count";

export function AppHeader({
  email,
  organizationName,
  organizationId,
  unreadAlerts = { status: "OK", count: 0 },
  openIncidents = { status: "OK", count: 0 },
}: {
  email: string;
  organizationName?: string;
  organizationId?: string;
  unreadAlerts?: UnreadAlertsView;
  openIncidents?: OpenIncidentsView;
}) {
  return (
    <>
      <SkipToContent />
      <header className="app-header">
        <div className="container app-header-inner">
          <div className="app-nav">
            <strong className="brand" style={{ margin: 0 }}>
              Monitoramento - Sites
            </strong>
            {organizationId ? (
              <AppNavLinks
                organizationId={organizationId}
                unreadAlerts={unreadAlerts}
                openIncidents={openIncidents}
              />
            ) : null}
          </div>
          <div className="app-nav app-nav-meta">
            {organizationName ? (
              <span className="muted" aria-label="Organização ativa">
                {organizationName}
              </span>
            ) : null}
            <span className="muted">{email}</span>
            <form action={logoutAction}>
              <button type="submit" className="btn btn-secondary">
                Sair
              </button>
            </form>
          </div>
        </div>
      </header>
    </>
  );
}
