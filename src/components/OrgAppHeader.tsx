import { AppHeader } from "@/components/AppHeader";
import { countUnreadAlerts } from "@/lib/alerts";

/** Header da org com contagem de avisos não lidos. */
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
  let unread = 0;
  try {
    unread = await countUnreadAlerts(userId, organizationId);
  } catch {
    unread = 0;
  }
  return (
    <AppHeader
      email={email}
      organizationName={organizationName}
      organizationId={organizationId}
      unreadAlerts={unread}
    />
  );
}
