"use client";

import {
  decideValidationAction,
  requestValidationAction,
  revokeAuthorizationAction,
} from "@/lib/site-actions";
import { MICROCOPY } from "@/lib/sites";

type Props = {
  organizationId: string;
  siteId: string;
  canRequest: boolean;
  canDecide: boolean;
  canRevoke: boolean;
};

export function AuthorizationActions({
  organizationId,
  siteId,
  canRequest,
  canDecide,
  canRevoke,
}: Props) {
  return (
    <div className="stack-actions" style={{ marginTop: 16 }}>
      {canRequest ? (
        <form
          action={async () => {
            await requestValidationAction(organizationId, siteId);
          }}
        >
          <button type="submit" className="btn btn-primary">
            Solicitar validação
          </button>
        </form>
      ) : null}

      {canDecide ? (
        <form
          className="form-panel"
          action={async (fd) => {
            await decideValidationAction(organizationId, siteId, fd);
          }}
        >
          <h2>Análise administrativa</h2>
          <label htmlFor="note">Nota da decisão</label>
          <textarea id="note" name="note" required rows={3} maxLength={500} />
          <label htmlFor="evidenceRef">Referência de evidência</label>
          <input
            id="evidenceRef"
            name="evidenceRef"
            required
            maxLength={200}
            placeholder="ex.: SYNTH-EVIDENCE-001"
          />
          <div className="actions">
            <button
              className="btn btn-primary"
              type="submit"
              name="decision"
              value="APPROVE"
            >
              Aprovar
            </button>
            <button
              className="btn btn-secondary"
              type="submit"
              name="decision"
              value="REJECT"
            >
              Recusar
            </button>
          </div>
        </form>
      ) : null}

      {canRevoke ? (
        <form
          className="form-panel"
          action={async (fd) => {
            if (!window.confirm(MICROCOPY.revokeConfirm)) return;
            await revokeAuthorizationAction(organizationId, siteId, fd);
          }}
        >
          <h2>Revogar autorização</h2>
          <label htmlFor="reason">Motivo</label>
          <textarea id="reason" name="reason" required rows={2} maxLength={500} />
          <button type="submit" className="btn btn-secondary">
            Revogar
          </button>
        </form>
      ) : null}
    </div>
  );
}
