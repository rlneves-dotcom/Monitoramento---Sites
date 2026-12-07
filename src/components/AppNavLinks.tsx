"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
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
import { navItemIsCurrent } from "@/lib/nav-current";

export function AppNavLinks({
  organizationId,
  unreadAlerts,
  openIncidents,
}: {
  organizationId: string;
  unreadAlerts: UnreadAlertsView;
  openIncidents: OpenIncidentsView;
}) {
  const pathname = usePathname() ?? "";
  const base = `/org/${organizationId}`;

  const items: { href: string; label: string; key: string }[] = [
    { href: `${base}/sites`, label: "Sites", key: "sites" },
    { href: `${base}/plano`, label: "Plano", key: "plano" },
    { href: `${base}/retencao`, label: "Retenção", key: "retencao" },
    { href: `${base}/equipe`, label: "Equipe", key: "equipe" },
    { href: `${base}/avisos`, label: "Avisos", key: "avisos" },
  ];

  return (
    <nav aria-label="Principal">
      {items.map((item) => {
        const current = navItemIsCurrent(pathname, item.key, organizationId);
        return (
          <Link
            key={item.key}
            href={item.href}
            {...(current ? { "aria-current": "page" as const } : {})}
          >
            {item.label}
            {item.key === "avisos" ? (
              <UnreadAlertsBadge
                key={`unread-${organizationId}`}
                organizationId={organizationId}
                view={unreadAlerts}
              />
            ) : null}
          </Link>
        );
      })}
      <OpenIncidentsBadge
        key={`open-${organizationId}`}
        organizationId={organizationId}
        view={openIncidents}
      />
    </nav>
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
