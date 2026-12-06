import Link from "next/link";
import { logoutAction } from "@/lib/auth-actions";
import {
  MICROCOPY_ALERTS,
  formatUnreadBadgeCount,
  unreadBadgeAriaLabel,
  type UnreadAlertsView,
} from "@/lib/alerts";

export function AppHeader({
  email,
  organizationName,
  organizationId,
  unreadAlerts = { status: "OK", count: 0 },
}: {
  email: string;
  organizationName?: string;
  organizationId?: string;
  unreadAlerts?: UnreadAlertsView;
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
                  key={organizationId}
                  organizationId={organizationId}
                  view={unreadAlerts}
                />
              </Link>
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
