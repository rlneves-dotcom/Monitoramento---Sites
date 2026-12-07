"use client";

import { useCallback, useEffect, useId, useRef } from "react";
import {
  getFocusableElements,
  isEscapeKey,
  trapTabKey,
} from "@/lib/accessible-confirm";

type AccessibleConfirmDialogProps = {
  open: boolean;
  title: string;
  description: string;
  confirmLabel: string;
  cancelLabel?: string;
  confirmPending?: boolean;
  onConfirm: () => void;
  onCancel: () => void;
  /** Elemento que recebe foco ao fechar (acionador). */
  returnFocusRef: React.RefObject<HTMLElement | null>;
};

export function AccessibleConfirmDialog({
  open,
  title,
  description,
  confirmLabel,
  cancelLabel = "Cancelar",
  confirmPending = false,
  onConfirm,
  onCancel,
  returnFocusRef,
}: AccessibleConfirmDialogProps) {
  const titleId = useId();
  const descId = useId();
  const panelRef = useRef<HTMLDivElement>(null);
  const cancelRef = useRef<HTMLButtonElement>(null);

  const focusCancel = useCallback(() => {
    cancelRef.current?.focus();
  }, []);

  useEffect(() => {
    if (!open) return;
    focusCancel();
    const panel = panelRef.current;
    if (!panel) return;

    const onKeyDown = (event: KeyboardEvent) => {
      if (isEscapeKey(event.key)) {
        event.preventDefault();
        onCancel();
        return;
      }
      const focusables = getFocusableElements(panel);
      trapTabKey(event, focusables, document.activeElement);
    };

    document.addEventListener("keydown", onKeyDown);
    return () => document.removeEventListener("keydown", onKeyDown);
  }, [open, focusCancel, onCancel]);

  const wasOpenRef = useRef(false);
  useEffect(() => {
    if (open) {
      wasOpenRef.current = true;
      return;
    }
    if (!wasOpenRef.current) return;
    wasOpenRef.current = false;
    const trigger = returnFocusRef.current;
    if (trigger && typeof trigger.focus === "function") {
      trigger.focus();
    }
  }, [open, returnFocusRef]);

  if (!open) return null;

  return (
    <div className="a11y-dialog-root" role="presentation">
      <div
        className="a11y-dialog-backdrop"
        aria-hidden="true"
        onClick={onCancel}
      />
      <div
        ref={panelRef}
        className="a11y-dialog-panel"
        role="dialog"
        aria-modal="true"
        aria-labelledby={titleId}
        aria-describedby={descId}
      >
        <h2 id={titleId} className="a11y-dialog-title">
          {title}
        </h2>
        <p id={descId} className="a11y-dialog-desc">
          {description}
        </p>
        <div className="a11y-dialog-actions">
          <button
            ref={cancelRef}
            type="button"
            className="btn btn-secondary"
            onClick={onCancel}
          >
            {cancelLabel}
          </button>
          <button
            type="button"
            className="btn btn-danger"
            disabled={confirmPending}
            aria-busy={confirmPending}
            onClick={onConfirm}
          >
            {confirmPending ? "Desativando…" : confirmLabel}
          </button>
        </div>
      </div>
    </div>
  );
}

export type { AccessibleConfirmDialogProps };
