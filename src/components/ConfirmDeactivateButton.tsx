"use client";

import { useCallback, useRef, useState, useTransition } from "react";
import { AccessibleConfirmDialog } from "@/components/AccessibleConfirmDialog";
import { deactivateSiteAction } from "@/lib/site-actions";
import { MICROCOPY } from "@/lib/sites";

export function ConfirmDeactivateButton({
  organizationId,
  siteId,
}: {
  organizationId: string;
  siteId: string;
}) {
  const [open, setOpen] = useState(false);
  const [pending, startTransition] = useTransition();
  const triggerRef = useRef<HTMLButtonElement>(null);

  const close = useCallback(() => {
    setOpen(false);
  }, []);

  const confirm = useCallback(() => {
    startTransition(async () => {
      await deactivateSiteAction(organizationId, siteId);
      setOpen(false);
    });
  }, [organizationId, siteId]);

  return (
    <>
      <button
        ref={triggerRef}
        type="button"
        className="btn btn-danger"
        disabled={pending}
        aria-busy={pending}
        aria-haspopup="dialog"
        aria-expanded={open}
        onClick={() => setOpen(true)}
      >
        {pending ? "Desativando…" : "Desativar"}
      </button>
      <AccessibleConfirmDialog
        open={open}
        title="Desativar site"
        description={MICROCOPY.deactivateConfirm}
        confirmLabel="Desativar site"
        cancelLabel="Cancelar"
        confirmPending={pending}
        onConfirm={confirm}
        onCancel={close}
        returnFocusRef={triggerRef}
      />
    </>
  );
}
