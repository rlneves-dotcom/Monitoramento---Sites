"use client";

import { useActionState } from "react";
import { useState } from "react";
import type { ActionResult } from "@/lib/auth-actions";
import { assignPlanAction } from "@/lib/plan-actions";
import type { PlanDefinition } from "@/lib/plans/catalog";

const initial: ActionResult = { ok: false, error: "" };

export function PlanAssignForm({
  organizationId,
  plans,
  currentPlanCode,
  currentMaxSites,
  currentMaxInvestigations,
}: {
  organizationId: string;
  plans: PlanDefinition[];
  currentPlanCode: string;
  currentMaxSites: number;
  currentMaxInvestigations: number;
}) {
  const action = assignPlanAction.bind(null, organizationId);
  const [state, formAction, pending] = useActionState(action, initial);
  const [planCode, setPlanCode] = useState(currentPlanCode);

  return (
    <form action={formAction} className="stack-form">
      <label>
        Plano
        <select
          name="planCode"
          value={planCode}
          onChange={(e) => setPlanCode(e.target.value)}
          required
        >
          {plans.map((p) => (
            <option key={p.code} value={p.code}>
              {p.name}
              {p.priceMonthlyBrl === null
                ? " — Sob consulta"
                : ` — ${p.priceMonthlyBrl.toLocaleString("pt-BR", {
                    style: "currency",
                    currency: "BRL",
                  })}/mês`}
            </option>
          ))}
        </select>
      </label>

      {planCode === "ENTERPRISE" ? (
        <>
          <label>
            Limite de sites (obrigatório)
            <input
              type="number"
              name="maxSites"
              min={1}
              step={1}
              defaultValue={currentMaxSites}
              required
            />
          </label>
          <label>
            Investigações/mês
            <input
              type="number"
              name="maxInvestigations"
              min={0}
              step={1}
              defaultValue={currentMaxInvestigations}
            />
          </label>
        </>
      ) : null}

      {state.error && !state.ok ? (
        <p className="alert alert-warning" role="alert">
          {state.error}
        </p>
      ) : null}

      <button type="submit" className="btn btn-primary" disabled={pending}>
        {pending ? "Salvando…" : "Atualizar plano"}
      </button>
    </form>
  );
}
