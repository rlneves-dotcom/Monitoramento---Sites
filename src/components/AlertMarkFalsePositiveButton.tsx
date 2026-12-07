"use client";

import { MICROCOPY_ALERTS } from "@/lib/alerts";
import { markAlertFalsePositiveAction } from "@/lib/alert-actions";

export function AlertMarkFalsePositiveButton({
  organizationId,
  alertId,
}: {
  organizationId: string;
  alertId: string;
}) {
  return (
    <form
      action={async () => {
        await markAlertFalsePositiveAction(organizationId, alertId);
      }}
    >
      <button type="submit" className="btn btn-secondary">
        {MICROCOPY_ALERTS.markFalsePositive}
      </button>
    </form>
  );
}
