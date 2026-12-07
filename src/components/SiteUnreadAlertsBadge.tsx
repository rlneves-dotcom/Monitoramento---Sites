import {
  formatUnreadBadgeCount,
  unreadBadgeAriaLabel,
} from "@/lib/alerts";

/** Indicador de não lidos no card da lista `/sites` (SPRINT-074). Oculto se count ≤ 0. */
export function SiteUnreadAlertsBadge({ count }: { count: number }) {
  const n = Math.max(0, Math.floor(count));
  if (n <= 0) return null;
  return (
    <p
      className="site-unread-alerts-badge badge"
      role="status"
      data-site-unread="ok"
      aria-label={unreadBadgeAriaLabel(n)}
    >
      {formatUnreadBadgeCount(n)}
    </p>
  );
}
