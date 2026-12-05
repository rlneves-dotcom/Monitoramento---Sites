"use client";

import { useActionState } from "react";
import type { InviteActionResult } from "@/lib/team-actions";
import { createInviteAction } from "@/lib/team-actions";
import { SubmitButton } from "@/components/SubmitButton";

const initial: InviteActionResult = { ok: false };

export function TeamInviteForm({ organizationId }: { organizationId: string }) {
  const action = createInviteAction.bind(null, organizationId);
  const [state, formAction] = useActionState(action, initial);

  return (
    <form action={formAction} className="form-panel" noValidate>
      <h2>Convidar revisor</h2>
      <p className="hint">
        Fluxo local: o código do convite será exibido uma única vez. Sem envio de
        e-mail.
      </p>
      {state.error ? (
        <div
          className={`alert ${state.ok ? "alert-success" : "alert-error"}`}
          role={state.ok ? "status" : "alert"}
        >
          {state.error}
        </div>
      ) : null}
      {state.ok && state.token ? (
        <div className="alert alert-success" role="status">
          <p>
            <strong>Código do convite (copie agora):</strong>
          </p>
          <code style={{ wordBreak: "break-all" }}>{state.token}</code>
        </div>
      ) : null}
      <label htmlFor="email">E-mail do convidado</label>
      <input id="email" name="email" type="email" required maxLength={254} />
      <SubmitButton pendingLabel="Criando…">Criar convite</SubmitButton>
    </form>
  );
}
