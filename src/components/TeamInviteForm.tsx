"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { useActionState } from "react";
import type { InviteActionResult } from "@/lib/team-actions";
import { createInviteAction } from "@/lib/team-actions";
import { MICROCOPY_TEAM } from "@/lib/team";
import { SubmitButton } from "@/components/SubmitButton";

const initial: InviteActionResult = { ok: false };

export function TeamInviteForm({ organizationId }: { organizationId: string }) {
  const router = useRouter();
  const action = createInviteAction.bind(null, organizationId);
  const [state, formAction] = useActionState(action, initial);
  const created = Boolean(state.ok && state.token);

  useEffect(() => {
    if (!created) return;
    // Atualiza lista de PENDING sem reenviar a Server Action.
    router.refresh();
  }, [created, router]);

  return (
    <form action={formAction} className="form-panel" noValidate>
      <h2>Convidar revisor</h2>
      <p className="hint">
        Fluxo local: o código do convite será exibido uma única vez. Sem envio de
        e-mail.
      </p>
      {!state.ok && state.error ? (
        <div className="alert alert-error" role="alert">
          {state.error}
        </div>
      ) : null}
      {created ? (
        <div className="alert alert-success" role="status">
          <p>
            <strong>{MICROCOPY_TEAM.inviteCreated}</strong>
          </p>
          <p>
            <strong>Código do convite (copie agora):</strong>
          </p>
          <code style={{ wordBreak: "break-all" }}>{state.token}</code>
        </div>
      ) : null}
      {!created ? (
        <>
          <label htmlFor="email">E-mail do convidado</label>
          <input id="email" name="email" type="email" required maxLength={254} />
          <SubmitButton pendingLabel="Criando…">Criar convite</SubmitButton>
        </>
      ) : (
        <p className="hint">
          Convite PENDING criado. Para gerar outro código, recarregue a página.
        </p>
      )}
    </form>
  );
}
