"use client";

import { useActionState } from "react";
import type { ActionResult } from "@/lib/auth-actions";
import { createOrganizationAction } from "@/lib/org-actions";
import { SubmitButton } from "@/components/SubmitButton";

const initial: ActionResult = { ok: false };

export function OrgCreateForm() {
  const [state, formAction] = useActionState(createOrganizationAction, initial);

  return (
    <form action={formAction} className="form-panel" noValidate>
      <h2 style={{ marginTop: 0, fontSize: "1.125rem" }}>Criar organização</h2>
      {state.error ? (
        <div className="alert alert-error" role="alert">
          {state.error}
        </div>
      ) : null}
      <div className="field">
        <label htmlFor="name">Nome da organização</label>
        <input id="name" name="name" required minLength={2} maxLength={80} />
      </div>
      <SubmitButton className="btn btn-primary">Criar organização</SubmitButton>
    </form>
  );
}
