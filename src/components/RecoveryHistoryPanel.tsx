import type { SiteIncident } from "@prisma/client";
import Link from "next/link";
import {
  MICROCOPY_RECOVERY,
  nextRecoveryLimit,
  type RecoveryHistoryPage,
} from "@/lib/recovery-history";

export function RecoveryHistoryPanel({
  organizationId,
  siteId,
  page,
}: {
  organizationId: string;
  siteId: string;
  page: RecoveryHistoryPage;
}) {
  return (
    <section
      className="form-panel"
      aria-label={MICROCOPY_RECOVERY.title}
      style={{ marginTop: "1rem" }}
    >
      <h2 style={{ fontSize: "1.1rem", marginTop: 0 }}>
        {MICROCOPY_RECOVERY.title}
      </h2>
      <p className="hint" role="note">
        {MICROCOPY_RECOVERY.hint}
      </p>

      {page.items.length === 0 ? (
        <p className="hint" role="status">
          {MICROCOPY_RECOVERY.empty}
        </p>
      ) : (
        <ul className="timeline">
          {page.items.map((inc) => (
            <RecoveryItem key={inc.id} incident={inc} />
          ))}
        </ul>
      )}

      {page.hasMore ? (
        <p style={{ marginTop: "0.75rem" }}>
          <Link
            className="btn btn-secondary"
            href={`/org/${organizationId}/sites/${siteId}?recoveryLimit=${nextRecoveryLimit(page.limit)}`}
          >
            {MICROCOPY_RECOVERY.loadMore}
          </Link>
        </p>
      ) : null}
    </section>
  );
}

function RecoveryItem({ incident }: { incident: SiteIncident }) {
  const at = incident.recoveredAt;
  return (
    <li>
      <strong>{MICROCOPY_RECOVERY.recoveredAt}</strong>{" "}
      {at
        ? at.toLocaleString("pt-BR", { timeZone: "America/Sao_Paulo" })
        : "—"}{" "}
      (America/Sao_Paulo)
      <p className="hint">
        Incidente {incident.status} · início{" "}
        {incident.startedAt.toLocaleString("pt-BR", {
          timeZone: "America/Sao_Paulo",
        })}
      </p>
    </li>
  );
}
