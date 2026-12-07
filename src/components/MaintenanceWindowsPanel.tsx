import type { MaintenanceWindow } from "@prisma/client";
import {
  MICROCOPY_MAINTENANCE,
  formatMaintenanceRangeUtcAsSp,
  maintenanceLifecycle,
} from "@/lib/maintenance";
import {
  cancelMaintenanceWindowAction,
  createMaintenanceWindowAction,
} from "@/lib/maintenance-actions";

export function MaintenanceWindowsPanel({
  organizationId,
  siteId,
  windows,
  canManage,
}: {
  organizationId: string;
  siteId: string;
  windows: MaintenanceWindow[];
  canManage: boolean;
}) {
  return (
    <section className="form-panel" aria-label={MICROCOPY_MAINTENANCE.title} style={{ marginTop: "1rem" }}>
      <h2 style={{ fontSize: "1.1rem", marginTop: 0 }}>
        {MICROCOPY_MAINTENANCE.title}
      </h2>
      <p className="hint">{MICROCOPY_MAINTENANCE.hint}</p>

      {canManage ? (
        <form
          action={createMaintenanceWindowAction.bind(null, organizationId, siteId)}
          className="stack-actions"
          style={{ flexDirection: "column", alignItems: "stretch" }}
        >
          <label>
            Início (data) — {MICROCOPY_MAINTENANCE.tzLabel}
            <input name="dateStart" type="date" required />
          </label>
          <label>
            Início (hora)
            <input name="timeStart" type="time" required />
          </label>
          <label>
            Fim (data)
            <input name="dateEnd" type="date" required />
          </label>
          <label>
            Fim (hora)
            <input name="timeEnd" type="time" required />
          </label>
          <label>
            Motivo (curto)
            <input
              name="reason"
              type="text"
              maxLength={200}
              required
              placeholder="Ex.: atualização de dependências"
            />
          </label>
          <button type="submit" className="btn btn-primary">
            {MICROCOPY_MAINTENANCE.create}
          </button>
        </form>
      ) : (
        <p className="hint">Somente owner/reviewer podem agendar ou cancelar.</p>
      )}

      {windows.length === 0 ? (
        <p className="hint" role="status">
          {MICROCOPY_MAINTENANCE.empty}
        </p>
      ) : (
        <ol className="timeline">
          {windows.map((w) => {
            const life = maintenanceLifecycle(w);
            const label =
              life === "FUTURE"
                ? MICROCOPY_MAINTENANCE.future
                : life === "ACTIVE"
                  ? MICROCOPY_MAINTENANCE.active
                  : life === "ENDED"
                    ? MICROCOPY_MAINTENANCE.ended
                    : MICROCOPY_MAINTENANCE.canceled;
            return (
              <li key={w.id}>
                <p>
                  <span className="health-pill health-muted">{label}</span>{" "}
                  {formatMaintenanceRangeUtcAsSp(w.startsAt, w.endsAt)}
                </p>
                <p className="hint">{w.reason}</p>
                {canManage && !w.canceledAt && life !== "ENDED" ? (
                  <form
                    action={cancelMaintenanceWindowAction.bind(
                      null,
                      organizationId,
                      siteId,
                      w.id,
                    )}
                  >
                    <button type="submit" className="btn btn-secondary">
                      {MICROCOPY_MAINTENANCE.cancel}
                    </button>
                  </form>
                ) : null}
              </li>
            );
          })}
        </ol>
      )}
    </section>
  );
}
