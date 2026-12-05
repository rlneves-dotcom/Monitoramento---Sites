"use client";

import { useTransition } from "react";
import { reactivateSiteAction } from "@/lib/site-actions";

export function ReactivateButton({
  organizationId,
  siteId,
  disabled,
}: {
  organizationId: string;
  siteId: string;
  disabled?: boolean;
}) {
  const [pending, startTransition] = useTransition();

  return (
    <button
      type="button"
      className="btn btn-primary"
      disabled={disabled || pending}
      aria-busy={pending}
      onClick={() => {
        startTransition(async () => {
          await reactivateSiteAction(organizationId, siteId);
        });
      }}
    >
      {pending ? "Reativando…" : "Reativar"}
    </button>
  );
}
