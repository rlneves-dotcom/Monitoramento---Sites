"use client";

import { markAlertReadAction } from "@/lib/alert-actions";

export function AlertMarkReadButton({
  organizationId,
  alertId,
}: {
  organizationId: string;
  alertId: string;
}) {
  return (
    <form
      action={async () => {
        await markAlertReadAction(organizationId, alertId);
      }}
    >
      <button type="submit" className="btn btn-secondary">
        Marcar como lido
      </button>
    </form>
  );
}
