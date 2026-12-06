import { AppHeader } from "@/components/AppHeader";
import {
  countUnreadAlerts,
  type UnreadAlertsView,
} from "@/lib/alerts";

/** Header da org com contagem de avisos não lidos (OK | UNAVAILABLE). */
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
  const unread: UnreadAlertsView = await countUnreadAlerts(
    userId,
    organizationId,
  );
  return (
    <AppHeader
      key={organizationId}
      email={email}
      organizationName={organizationName}
      organizationId={organizationId}
      unreadAlerts={unread}
    />
  );
}
