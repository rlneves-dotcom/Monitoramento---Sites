import Link from "next/link";
import { logoutAction } from "@/lib/auth-actions";
import {
  MICROCOPY_ALERTS,
  formatUnreadBadgeCount,
  unreadBadgeAriaLabel,
  type UnreadAlertsView,
} from "@/lib/alerts";
import {
  MICROCOPY_OPEN_INCIDENTS,
  formatOpenIncidentsBadgeCount,
  openIncidentsBadgeAriaLabel,
  type OpenIncidentsView,
} from "@/lib/open-incidents-count";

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
    <header className="app-header">
      <div className="container app-header-inner">
        <div className="app-nav">
          <strong className="brand" style={{ margin: 0 }}>
            Monitoramento - Sites
          </strong>
          {organizationId ? (
            <nav aria-label="Principal">
              <Link href={`/org/${organizationId}/sites`}>Sites</Link>
              <Link href={`/org/${organizationId}/plano`}>Plano</Link>
              <Link href={`/org/${organizationId}/retencao`}>Retenção</Link>
              <Link href={`/org/${organizationId}/equipe`}>Equipe</Link>
              <Link href={`/org/${organizationId}/avisos`}>
                Avisos
                <UnreadAlertsBadge
                  key={`unread-${organizationId}`}
                  organizationId={organizationId}
                  view={unreadAlerts}
                />
              </Link>
              <OpenIncidentsBadge
                key={`open-${organizationId}`}
                organizationId={organizationId}
                view={openIncidents}
              />
            </nav>
          ) : null}
        </div>
        <div className="app-nav">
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
  );
}

function UnreadAlertsBadge({
  organizationId,
  view,
}: {
  organizationId: string;
  view: UnreadAlertsView;
}) {
  if (view.status === "UNAVAILABLE") {
    return (
      <span
        className="unread-badge unread-badge-unavailable"
        data-org={organizationId}
        data-unread-status="unavailable"
        aria-label={MICROCOPY_ALERTS.unreadUnavailable}
        title={MICROCOPY_ALERTS.unreadUnavailable}
      >
        —
      </span>
    );
  }

  if (view.count === 0) {
    return (
      <span
        className="unread-badge unread-badge-zero"
        data-org={organizationId}
        data-unread-status="zero"
        aria-label={MICROCOPY_ALERTS.unreadZero}
        title={MICROCOPY_ALERTS.unreadZero}
      >
        0
      </span>
    );
  }

  const label = formatUnreadBadgeCount(view.count);
  return (
    <span
      className="unread-badge"
      data-org={organizationId}
      data-unread-status="ok"
      aria-label={unreadBadgeAriaLabel(view.count)}
    >
      {label}
    </span>
  );
}

/** Badge informativo (sem link) — logo após avisos na ordem de leitura. */
function OpenIncidentsBadge({
  organizationId,
  view,
}: {
  organizationId: string;
  view: OpenIncidentsView;
}) {
  if (view.status === "UNAVAILABLE") {
    return (
      <span
        className="unread-badge unread-badge-unavailable open-incidents-badge"
        data-org={organizationId}
        data-open-incidents-status="unavailable"
        aria-label={MICROCOPY_OPEN_INCIDENTS.unavailable}
        title={MICROCOPY_OPEN_INCIDENTS.unavailable}
      >
        —
      </span>
    );
  }

  if (view.count === 0) {
    return (
      <span
        className="unread-badge unread-badge-zero open-incidents-badge"
        data-org={organizationId}
        data-open-incidents-status="zero"
        aria-label={MICROCOPY_OPEN_INCIDENTS.zero}
        title={MICROCOPY_OPEN_INCIDENTS.zero}
      >
        0
      </span>
    );
  }

  const label = formatOpenIncidentsBadgeCount(view.count);
  return (
    <span
      className="unread-badge open-incidents-badge"
      data-org={organizationId}
      data-open-incidents-status="ok"
      aria-label={openIncidentsBadgeAriaLabel(view.count)}
      title={openIncidentsBadgeAriaLabel(view.count)}
    >
      {label}
    </span>
  );
}
