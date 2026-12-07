import { AppHeader } from "@/components/AppHeader";
import {
  countUnreadAlerts,
  type UnreadAlertsView,
} from "@/lib/alerts";
import {
  countOpenIncidents,
  type OpenIncidentsView,
} from "@/lib/open-incidents-count";

/** Header da org com avisos não lidos e incidentes abertos (OK | UNAVAILABLE). */
export async function OrgAppHeader({
  email,
  userId,
  organizationName,
  organizationId,
}: {
  email: string;
  userId: string;
  organizationName: string;
  organizationId: string;
}) {
  const [unread, openIncidents]: [UnreadAlertsView, OpenIncidentsView] =
    await Promise.all([
      countUnreadAlerts(userId, organizationId),
      countOpenIncidents(userId, organizationId),
    ]);
  return (
    <AppHeader
      key={organizationId}
      email={email}
      organizationName={organizationName}
      organizationId={organizationId}
      unreadAlerts={unread}
      openIncidents={openIncidents}
    />
  );
}
