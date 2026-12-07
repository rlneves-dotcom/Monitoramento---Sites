import { setSiteAlertMutedAction } from "@/lib/alert-actions";
import { MICROCOPY_ALERTS } from "@/lib/alerts";

/** Selo somente leitura na lista `/sites` (SPRINT-067). */
export function SiteAlertMutedBadge() {
  return (
    <p
      className="site-alert-muted-seal"
      role="status"
      data-site-mute="muted"
      aria-label={MICROCOPY_ALERTS.siteMuteListBadge}
    >
      {MICROCOPY_ALERTS.siteMuteListBadge}
    </p>
  );
}

export function SiteAlertMutePanel({
  organizationId,
  siteId,
  muted,
}: {
  organizationId: string;
  siteId: string;
  muted: boolean;
}) {
  const muteAction = setSiteAlertMutedAction.bind(
    null,
    organizationId,
    siteId,
    true,
  );
  const unmuteAction = setSiteAlertMutedAction.bind(
    null,
    organizationId,
    siteId,
    false,
  );

  return (
    <section
      className="form-panel"
      aria-label={MICROCOPY_ALERTS.siteMuteTitle}
      style={{ marginTop: "1rem" }}
    >
      <h2 style={{ fontSize: "1.05rem", marginTop: 0 }}>
        {MICROCOPY_ALERTS.siteMuteTitle}
      </h2>
      <p className="hint" role="note">
        {MICROCOPY_ALERTS.siteMuteHint}
      </p>
      <p className="hint" role="status">
        {muted
          ? MICROCOPY_ALERTS.siteMuteActive
          : MICROCOPY_ALERTS.siteMuteInactive}
      </p>
      {muted ? (
        <form action={unmuteAction}>
          <button type="submit" className="btn btn-secondary">
            {MICROCOPY_ALERTS.siteMuteUnmute}
          </button>
        </form>
      ) : (
        <form action={muteAction}>
          <button type="submit" className="btn btn-secondary">
            {MICROCOPY_ALERTS.siteMuteAction}
          </button>
        </form>
      )}
    </section>
  );
}
