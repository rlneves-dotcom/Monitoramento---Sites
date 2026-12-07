import Link from "next/link";
import { redirect } from "next/navigation";
import type { Metadata } from "next";
import { OrgAppHeader } from "@/components/OrgAppHeader";
import { SiteAvailabilityMetricsPanel } from "@/components/SiteAvailabilityMetrics";
import {
  METRICS_DEFAULT_WINDOW_HOURS,
} from "@/lib/availability-metrics";
import {
  MICROCOPY_REPORT,
  getSiteHealthReport,
} from "@/lib/health-report";
import { setActiveOrganization } from "@/lib/org-actions";
import { getCurrentUser } from "@/lib/session";
import { prisma } from "@/lib/db";

export const metadata: Metadata = {
  robots: { index: false, follow: false },
};

function parseWindowHours(raw: string | undefined): number {
  const n = Number(raw);
  if (!Number.isFinite(n) || n < 1 || n > 24 * 90) {
    return METRICS_DEFAULT_WINDOW_HOURS;
  }
  return Math.floor(n);
}

export default async function SiteHealthReportPage({
  params,
  searchParams,
}: {
  params: Promise<{ orgId: string; siteId: string }>;
  searchParams: Promise<{ hours?: string }>;
}) {
  const { orgId, siteId } = await params;
  const sp = await searchParams;
  const user = await getCurrentUser();
  if (!user) redirect("/login");

  const hours = parseWindowHours(sp.hours);

  let report;
  try {
    report = await getSiteHealthReport(user.id, orgId, siteId, {
      windowHours: hours,
    });
  } catch {
    redirect(`/org/${orgId}/sites`);
  }

  await setActiveOrganization(orgId);
  const orgName =
    (
      await prisma.organization.findUnique({
        where: { id: orgId },
        select: { name: true },
      })
    )?.name ?? "Organização";

  const csvHref = `/org/${orgId}/sites/${siteId}/relatorio/csv?hours=${hours}`;

  return (
    <>
      <OrgAppHeader
        email={user.email}
        userId={user.id}
        organizationName={orgName}
        organizationId={orgId}
      />
      <main className="container page">
        <div className="page-head">
          <div>
            <h1>{MICROCOPY_REPORT.title}</h1>
            <p className="counter">{report.siteName}</p>
            <p className="hint">{MICROCOPY_REPORT.hint}</p>
          </div>
          <div className="actions">
            <a className="btn" href={csvHref}>
              {MICROCOPY_REPORT.exportCsv}
            </a>
            <Link
              className="btn btn-secondary"
              href={`/org/${orgId}/sites/${siteId}`}
            >
              Voltar ao site
            </Link>
          </div>
        </div>

        <p className="hint">
          Período: últimas {hours} h · fuso de exibição {MICROCOPY_REPORT.tz} ·
          timestamps no CSV em UTC.
        </p>

        <SiteAvailabilityMetricsPanel metrics={report.metrics} />

        <section className="form-panel" aria-label="Incidentes do período">
          <h2 style={{ fontSize: "1.1rem", marginTop: 0 }}>
            Incidentes (período)
          </h2>
          {report.incidents.length === 0 ? (
            <p className="hint">Nenhum incidente no período.</p>
          ) : (
            <ul className="timeline">
              {report.incidents.map((inc) => (
                <li key={inc.id}>
                  <span className="health-pill">INCIDENTE · {inc.status}</span>{" "}
                  {inc.condition} · início{" "}
                  {inc.startedAt.toLocaleString("pt-BR", {
                    timeZone: MICROCOPY_REPORT.tz,
                  })}
                  {inc.recoveredAt
                    ? ` · fim ${inc.recoveredAt.toLocaleString("pt-BR", {
                        timeZone: MICROCOPY_REPORT.tz,
                      })}`
                    : " · aberto"}
                </li>
              ))}
            </ul>
          )}
        </section>

        <section
          className="form-panel"
          aria-label="Janelas de manutenção do período"
        >
          <h2 style={{ fontSize: "1.1rem", marginTop: 0 }}>
            Manutenções (período)
          </h2>
          {report.maintenanceWindows.length === 0 ? (
            <p className="hint">Nenhuma janela de manutenção no período.</p>
          ) : (
            <ul className="timeline">
              {report.maintenanceWindows.map((w) => (
                <li key={w.id}>
                  <span className="health-pill health-muted">
                    MANUTENÇÃO
                    {w.canceledAt ? " · cancelada" : ""}
                  </span>{" "}
                  {w.startsAt.toLocaleString("pt-BR", {
                    timeZone: MICROCOPY_REPORT.tz,
                  })}{" "}
                  →{" "}
                  {w.endsAt.toLocaleString("pt-BR", {
                    timeZone: MICROCOPY_REPORT.tz,
                  })}
                  {w.reason ? ` · ${w.reason}` : ""}
                </li>
              ))}
            </ul>
          )}
        </section>
      </main>
    </>
  );
}
