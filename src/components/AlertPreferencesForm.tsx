"use client";

import { useActionState } from "react";
import type { ActionResult } from "@/lib/auth-actions";
import { saveAlertPreferencesAction } from "@/lib/alert-actions";

const initial: ActionResult = { ok: false, error: "" };

export function AlertPreferencesForm({
  organizationId,
  notifyConfirmed,
  notifyRecovered,
}: {
  organizationId: string;
  notifyConfirmed: boolean;
  notifyRecovered: boolean;
}) {
  const action = saveAlertPreferencesAction.bind(null, organizationId);
  const [state, formAction, pending] = useActionState(action, initial);

  return (
    <form action={formAction} className="stack-form">
      <label>
        <input
          type="checkbox"
          name="notifyConfirmed"
          defaultChecked={notifyConfirmed}
        />{" "}
        Avisar incidentes confirmados
      </label>
      <label>
        <input
          type="checkbox"
          name="notifyRecovered"
          defaultChecked={notifyRecovered}
        />{" "}
        Avisar recuperações
      </label>
      {state.error && !state.ok ? (
        <p className="alert alert-warning" role="alert">
          {state.error}
        </p>
      ) : null}
      <button type="submit" className="btn btn-primary" disabled={pending}>
        {pending ? "Salvando…" : "Salvar preferências"}
      </button>
    </form>
  );
}
