"use client";

import { useTransition } from "react";
import { deactivateSiteAction } from "@/lib/site-actions";
import { MICROCOPY } from "@/lib/sites";

export function ConfirmDeactivateButton({
  organizationId,
  siteId,
}: {
  organizationId: string;
  siteId: string;
}) {
  const [pending, startTransition] = useTransition();

  return (
    <button
      type="button"
      className="btn btn-danger"
      disabled={pending}
      aria-busy={pending}
      onClick={() => {
        if (!window.confirm(MICROCOPY.deactivateConfirm)) {
          return;
        }
        startTransition(async () => {
          await deactivateSiteAction(organizationId, siteId);
        });
      }}
    >
      {pending ? "Desativando…" : "Desativar"}
    </button>
  );
}
