"use client";

import { useActionState } from "react";
import type { ActionResult } from "@/lib/auth-actions";
import { acceptInviteAction } from "@/lib/team-actions";
import { SubmitButton } from "@/components/SubmitButton";

const initial: ActionResult = { ok: false };

export function AcceptInviteForm() {
  const [state, formAction] = useActionState(acceptInviteAction, initial);

  return (
    <form action={formAction} className="form-panel" noValidate>
      <h2>Aceitar convite de revisor</h2>
      <p className="hint">
        Use a conta com o mesmo e-mail do convite e cole o código recebido.
      </p>
      {state.error ? (
        <div className="alert alert-error" role="alert">
          {state.error}
        </div>
      ) : null}
      <label htmlFor="token">Código do convite</label>
      <input id="token" name="token" required autoComplete="off" />
      <SubmitButton pendingLabel="Aceitando…">Aceitar</SubmitButton>
    </form>
  );
}
