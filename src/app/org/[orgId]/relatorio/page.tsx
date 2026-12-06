import Link from "next/link";
import { redirect } from "next/navigation";
import type { Metadata } from "next";
import { OrgAppHeader } from "@/components/OrgAppHeader";
import { METRICS_DEFAULT_WINDOW_HOURS } from "@/lib/availability-metrics";
import {
  MICROCOPY_REPORT,
  ORG_EXPORT_MAX_DATA_ROWS,
  ORG_EXPORT_MAX_SITES,
  OrgExportLimitError,
  countSiteHealthCsvDataRows,
  getOrgHealthExport,
  type OrgHealthExport,
} from "@/lib/health-report";
import { requireMembership } from "@/lib/org";
import { setActiveOrganization } from "@/lib/org-actions";
import { getCurrentUser } from "@/lib/session";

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

export default async function OrgHealthReportPage({
  params,
  searchParams,
}: {
  params: Promise<{ orgId: string }>;
  searchParams: Promise<{ hours?: string }>;
}) {
  const { orgId } = await params;
  const sp = await searchParams;
  const user = await getCurrentUser();
  if (!user) redirect("/login");

  let membership;
  try {
    membership = await requireMembership(user.id, orgId);
  } catch {
    redirect("/organizacao");
  }

  await setActiveOrganization(orgId);
  const hours = parseWindowHours(sp.hours);
  const orgName = membership.organization.name;

  let exportData: OrgHealthExport | null = null;
  let limitError: OrgExportLimitError | null = null;
  try {
    exportData = await getOrgHealthExport(user.id, orgId, {
      windowHours: hours,
    });
  } catch (err) {
    if (err instanceof OrgExportLimitError) {
      limitError = err;
    } else {
      redirect("/organizacao");
    }
  }

  const emptyOrg = exportData != null && exportData.siteCount === 0;
  const canDownload = exportData != null && !limitError;
  const csvHref = `/org/${orgId}/relatorio/csv?hours=${hours}`;
  const estimatedRows =
    exportData?.reports.reduce(
      (sum, r) => sum + countSiteHealthCsvDataRows(r),
      0,
    ) ??
    limitError?.dataRows ??
    0;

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
            <h1>{MICROCOPY_REPORT.orgTitle}</h1>
            <p className="counter">{orgName}</p>
            <p className="hint">{MICROCOPY_REPORT.orgHint}</p>
          </div>
          <div className="actions">
            {canDownload ? (
              <a className="btn" href={csvHref}>
                {MICROCOPY_REPORT.orgExportCsv}
              </a>
            ) : null}
            <Link className="btn btn-secondary" href={`/org/${orgId}/sites`}>
              Voltar aos sites
            </Link>
          </div>
        </div>

        <p className="hint">
          Período: últimas {hours} h · fuso {MICROCOPY_REPORT.tz} · timestamps
          no CSV em UTC · limites locais: até {ORG_EXPORT_MAX_SITES} sites e{" "}
          {ORG_EXPORT_MAX_DATA_ROWS} linhas de dados.
        </p>

        {limitError ? (
          <div className="alert" role="alert">
            {limitError.message} Download bloqueado por completo (sem arquivo
            parcial).
          </div>
        ) : null}

        {emptyOrg ? (
          <p className="hint" role="status">
            {MICROCOPY_REPORT.orgEmpty} O CSV conterá apenas o cabeçalho.
          </p>
        ) : null}

        {exportData && !limitError ? (
          <section className="form-panel" aria-label="Resumo da exportação">
            <h2 style={{ fontSize: "1.1rem", marginTop: 0 }}>Resumo</h2>
            <p>
              <strong>Sites:</strong> {exportData.siteCount} ·{" "}
              <strong>Linhas estimadas:</strong> {estimatedRows}
            </p>
            {exportData.siteCount > 0 ? (
              <ul className="timeline">
                {exportData.reports.map((r) => {
                  const states = r.metrics.bySource
                    .map((s) => `${s.source}:${s.windowState}`)
                    .join(" · ");
                  return (
                    <li key={r.siteId}>
                      <Link href={`/org/${orgId}/sites/${r.siteId}/relatorio`}>
                        {r.siteName}
                      </Link>{" "}
                      <span className="health-pill health-muted">{states}</span>
                    </li>
                  );
                })}
              </ul>
            ) : null}
          </section>
        ) : null}
      </main>
    </>
  );
}
