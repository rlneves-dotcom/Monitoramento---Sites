"use client";

import { useActionState } from "react";
import Link from "next/link";
import type { ActionResult } from "@/lib/auth-actions";
import { MICROCOPY } from "@/lib/sites";
import { SubmitButton } from "@/components/SubmitButton";

type SiteFormProps = {
  organizationId: string;
  mode: "create" | "edit";
  action: (prev: ActionResult, formData: FormData) => Promise<ActionResult>;
  initial?: {
    name: string;
    address: string;
    authorizationScope: string;
  };
  atLimit?: boolean;
};

const initialState: ActionResult = { ok: false };

export function SiteForm({
  organizationId,
  mode,
  action,
  initial,
  atLimit = false,
}: SiteFormProps) {
  const [state, formAction] = useActionState(action, initialState);
  const isCreate = mode === "create";

  return (
    <form action={formAction} className="form-panel" noValidate>
      <h1>{isCreate ? "Adicionar site" : "Editar site"}</h1>
      <p className="lead">
        Cadastre apenas sites que você tem autorização para gerenciar. Nenhuma
        checagem de rede será iniciada nesta etapa.
      </p>

      {atLimit && isCreate ? (
        <div className="alert alert-warning" role="status">
          {MICROCOPY.limit}
        </div>
      ) : null}

      {state.error ? (
        <div className="alert alert-error" role="alert">
          {state.error}
        </div>
      ) : null}

      <div className="field">
        <label htmlFor="name">Nome</label>
        <input
          id="name"
          name="name"
          required
          minLength={2}
          maxLength={80}
          defaultValue={initial?.name}
          disabled={atLimit && isCreate}
        />
      </div>

      <div className="field">
        <label htmlFor="address">Endereço</label>
        <input
          id="address"
          name="address"
          required
          placeholder="exemplo.com.br"
          defaultValue={initial?.address}
          disabled={atLimit && isCreate}
          aria-describedby="address-hint"
        />
        <span id="address-hint" className="hint">
          Use o domínio (ex.: exemplo.com.br). O monitoramento não foi iniciado.
        </span>
      </div>

      <div className="field">
        <label htmlFor="authorizationScope">Escopo da autorização</label>
        <input
          id="authorizationScope"
          name="authorizationScope"
          required
          minLength={3}
          maxLength={200}
          defaultValue={
            initial?.authorizationScope ||
            "Responsável ou autorizado a cadastrar o site"
          }
          disabled={atLimit && isCreate}
        />
      </div>

      <label className="checkbox">
        <input
          type="checkbox"
          name="authorizationDeclared"
          required
          defaultChecked={!isCreate}
          disabled={atLimit && isCreate}
        />
        <span>{MICROCOPY.declaration}</span>
      </label>

      <p className="hint" role="note">
        {MICROCOPY.status}. {MICROCOPY.statusComplement}
      </p>

      <div className="stack-actions">
        <SubmitButton
          className="btn btn-primary"
          pendingLabel="Salvando…"
        >
          Salvar
        </SubmitButton>
        <Link className="btn btn-secondary" href={`/org/${organizationId}/sites`}>
          Cancelar
        </Link>
      </div>
    </form>
  );
}
