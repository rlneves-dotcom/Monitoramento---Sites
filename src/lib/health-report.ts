import type {
  MaintenanceWindow,
  SiteIncident,
  SiteObservation,
} from "@prisma/client";
import {
  formatAvailabilityPercent,
  getSiteAvailabilityMetrics,
  resolveMetricsWindow,
  type SiteAvailabilityMetrics,
} from "@/lib/availability-metrics";
import { prisma } from "@/lib/db";
import { requireMembership } from "@/lib/org";
import { listSitesForOrg } from "@/lib/sites";

export const MICROCOPY_REPORT = {
  title: "Relatório de saúde",
  hint: "Indicadores observacionais — sem compromisso de SLA.",
  tz: "America/Sao_Paulo",
  exportCsv: "Exportar CSV",
  noData: "NO_DATA",
  onlyInconclusive: "ONLY_INCONCLUSIVE",
  orgTitle: "Exportação consolidada da organização",
  orgExportCsv: "Exportar CSV da organização",
  orgEmpty: "Esta organização ainda não tem sites.",
  orgHint: "Mesmo período para todos os sites — sem compromisso de SLA.",
} as const;

/**
 * Limites locais (SPRINT-015): geração síncrona no servidor.
 * 50 sites cobre planos típicos; 10k linhas ≈ 50×~200 linhas (métricas+eventos+obs).
 * Acima disso o custo de memória/CPU local sobe sem paginação — bloquear inteiro.
 */
export const ORG_EXPORT_MAX_SITES = 50;
export const ORG_EXPORT_MAX_DATA_ROWS = 10_000;

export type SiteHealthReport = {
  organizationId: string;
  siteId: string;
  siteName: string;
  windowStart: Date;
  windowEnd: Date;
  metrics: SiteAvailabilityMetrics;
  incidents: SiteIncident[];
  maintenanceWindows: MaintenanceWindow[];
  observations: SiteObservation[];
};

export type OrgHealthExport = {
  organizationId: string;
  organizationName: string;
  windowStart: Date;
  windowEnd: Date;
  siteCount: number;
  reports: SiteHealthReport[];
};

export class OrgExportLimitError extends Error {
  readonly code: "TOO_MANY_SITES" | "TOO_MANY_ROWS";
  readonly siteCount: number;
  readonly dataRows: number;

  constructor(
    code: "TOO_MANY_SITES" | "TOO_MANY_ROWS",
    message: string,
    siteCount: number,
    dataRows: number,
  ) {
    super(message);
    this.name = "OrgExportLimitError";
    this.code = code;
    this.siteCount = siteCount;
    this.dataRows = dataRows;
  }
}

function overlapsPeriod(
  start: Date,
  end: Date,
  windowStart: Date,
  windowEnd: Date,
): boolean {
  return start.getTime() < windowEnd.getTime() && end.getTime() > windowStart.getTime();
}

export async function getSiteHealthReport(
  userId: string,
  organizationId: string,
  siteId: string,
  options?: { windowHours?: number; windowStart?: Date; windowEnd?: Date },
): Promise<SiteHealthReport> {
  await requireMembership(userId, organizationId);
  const site = await prisma.site.findFirst({
    where: { id: siteId, organizationId },
    select: { id: true, name: true },
  });
  if (!site) throw new Error("SITE_NOT_FOUND");

  const { windowStart, windowEnd } = resolveMetricsWindow(options);
  const metrics = await getSiteAvailabilityMetrics(
    userId,
    organizationId,
    siteId,
    { windowStart, windowEnd },
  );

  const [incidents, maintenanceWindows, observations] = await Promise.all([
    prisma.siteIncident.findMany({
      where: {
        siteId,
        organizationId,
        startedAt: { lte: windowEnd },
        OR: [
          { recoveredAt: null },
          { recoveredAt: { gte: windowStart } },
        ],
      },
      orderBy: [{ startedAt: "desc" }, { id: "desc" }],
    }),
    prisma.maintenanceWindow.findMany({
      where: {
        siteId,
        organizationId,
        startsAt: { lt: windowEnd },
        endsAt: { gt: windowStart },
      },
      orderBy: [{ startsAt: "desc" }, { id: "desc" }],
    }),
    prisma.siteObservation.findMany({
      where: {
        siteId,
        organizationId,
        observedAt: { gte: windowStart, lte: windowEnd },
      },
      orderBy: [{ observedAt: "desc" }, { id: "desc" }],
      take: 500,
    }),
  ]);

  const now = new Date();
  const incidentsInPeriod = incidents.filter((inc) => {
    const end = inc.recoveredAt ?? now;
    return overlapsPeriod(inc.startedAt, end, windowStart, windowEnd);
  });

  return {
    organizationId,
    siteId,
    siteName: site.name,
    windowStart,
    windowEnd,
    metrics,
    incidents: incidentsInPeriod,
    maintenanceWindows,
    observations,
  };
}

export function countSiteHealthCsvDataRows(report: SiteHealthReport): number {
  let n =
    report.metrics.bySource.length +
    report.incidents.length +
    report.maintenanceWindows.length +
    report.observations.length;
  if (
    report.observations.length === 0 &&
    report.metrics.bySource.every((s) => s.windowState === "NO_DATA")
  ) {
    n += 1;
  }
  return n;
}

export function assertOrgExportWithinLimits(
  siteCount: number,
  dataRows: number,
): void {
  if (siteCount > ORG_EXPORT_MAX_SITES) {
    throw new OrgExportLimitError(
      "TOO_MANY_SITES",
      `A organização tem ${siteCount} sites; o limite local de exportação é ${ORG_EXPORT_MAX_SITES}. Reduza o período ou exporte por site.`,
      siteCount,
      dataRows,
    );
  }
  if (dataRows > ORG_EXPORT_MAX_DATA_ROWS) {
    throw new OrgExportLimitError(
      "TOO_MANY_ROWS",
      `A exportação geraria ${dataRows} linhas; o limite local é ${ORG_EXPORT_MAX_DATA_ROWS}. Reduza o período ou exporte por site.`,
      siteCount,
      dataRows,
    );
  }
}

/**
 * Consolidado por organização — só sites de listSitesForOrg; sem download parcial se limite.
 */
export async function getOrgHealthExport(
  userId: string,
  organizationId: string,
  options?: { windowHours?: number; windowStart?: Date; windowEnd?: Date },
): Promise<OrgHealthExport> {
  const membership = await requireMembership(userId, organizationId);
  const { windowStart, windowEnd } = resolveMetricsWindow(options);
  const sites = await listSitesForOrg(userId, organizationId);

  assertOrgExportWithinLimits(sites.length, 0);

  const reports: SiteHealthReport[] = [];
  for (const site of sites) {
    reports.push(
      await getSiteHealthReport(userId, organizationId, site.id, {
        windowStart,
        windowEnd,
      }),
    );
  }

  const dataRows = reports.reduce(
    (sum, r) => sum + countSiteHealthCsvDataRows(r),
    0,
  );
  assertOrgExportWithinLimits(sites.length, dataRows);

  return {
    organizationId,
    organizationName: membership.organization.name,
    windowStart,
    windowEnd,
    siteCount: sites.length,
    reports,
  };
}

function csvEscape(value: string): string {
  if (/[",\n\r]/.test(value)) return `"${value.replace(/"/g, '""')}"`;
  return value;
}

function isoUtc(d: Date): string {
  return d.toISOString();
}

function row(cells: Array<string | number | null | undefined>): string {
  return cells.map((c) => csvEscape(c == null ? "" : String(c))).join(",");
}

const CSV_HEADER =
  "site_name,section,source_or_type,state_or_status,total,conclusive,inconclusive,maintenance_conclusive,availability_product,availability_raw,latency_avg_ms,observed_at_utc,availability_result_or_end,classification,in_maintenance,duration_ms";

function appendSiteDataRows(lines: string[], report: SiteHealthReport): void {
  const site = report.siteName;

  for (const src of report.metrics.bySource) {
    const state =
      src.windowState === "NO_DATA"
        ? MICROCOPY_REPORT.noData
        : src.windowState === "ONLY_INCONCLUSIVE"
          ? MICROCOPY_REPORT.onlyInconclusive
          : "HAS_METRICS";
    lines.push(
      row([
        site,
        "metrics",
        src.source,
        state,
        src.totalCount,
        src.conclusiveCount,
        src.inconclusiveCount,
        src.maintenanceConclusiveCount,
        formatAvailabilityPercent(src.availabilityRatio),
        formatAvailabilityPercent(src.availabilityRatioRaw),
        src.latencyMs.avg,
        "",
        "",
        "",
        "",
        "",
      ]),
    );
  }

  for (const inc of report.incidents) {
    lines.push(
      row([
        site,
        "incident",
        "INCIDENT",
        inc.status,
        "",
        "",
        "",
        "",
        "",
        "",
        "",
        isoUtc(inc.startedAt),
        inc.recoveredAt ? isoUtc(inc.recoveredAt) : "OPEN",
        inc.condition,
        "",
        "",
      ]),
    );
  }

  for (const w of report.maintenanceWindows) {
    lines.push(
      row([
        site,
        "maintenance",
        "MAINTENANCE",
        w.canceledAt ? "CANCELED" : "WINDOW",
        "",
        "",
        "",
        "",
        "",
        "",
        "",
        isoUtc(w.startsAt),
        isoUtc(w.endsAt),
        w.canceledAt ? "canceled" : "scheduled",
        "",
        "",
      ]),
    );
  }

  for (const o of report.observations) {
    lines.push(
      row([
        site,
        "observation",
        o.source,
        "",
        "",
        "",
        "",
        "",
        "",
        "",
        "",
        isoUtc(o.observedAt),
        o.availabilityResult,
        o.classification,
        o.inMaintenance ? "true" : "false",
        o.durationMs,
      ]),
    );
  }

  if (
    report.observations.length === 0 &&
    report.metrics.bySource.every((s) => s.windowState === "NO_DATA")
  ) {
    lines.push(
      row([
        site,
        "empty",
        "ALL",
        MICROCOPY_REPORT.noData,
        0,
        0,
        0,
        0,
        "",
        "",
        "",
        "",
        "",
        "",
        "",
        "",
      ]),
    );
  }
}

/**
 * CSV autenticado por site — inclui site_name; sem decisionNote/evidenceRef/IDs internos.
 */
export function buildSiteHealthCsv(report: SiteHealthReport): string {
  const lines: string[] = [];
  lines.push(`# site=${csvEscape(report.siteName)}`);
  lines.push(
    `# interval_utc=${isoUtc(report.windowStart)}/${isoUtc(report.windowEnd)}`,
  );
  lines.push(`# timezone_display=${MICROCOPY_REPORT.tz}`);
  lines.push(CSV_HEADER);
  appendSiteDataRows(lines, report);
  return `${lines.join("\n")}\n`;
}

/**
 * CSV consolidado — cabeçalho único; org sem sites = só cabeçalho.
 */
export function buildOrgHealthCsv(exportData: OrgHealthExport): string {
  const lines: string[] = [];
  lines.push(`# organization=${csvEscape(exportData.organizationName)}`);
  lines.push(`# site_count=${exportData.siteCount}`);
  lines.push(
    `# interval_utc=${isoUtc(exportData.windowStart)}/${isoUtc(exportData.windowEnd)}`,
  );
  lines.push(`# timezone_display=${MICROCOPY_REPORT.tz}`);
  lines.push(CSV_HEADER);
  for (const report of exportData.reports) {
    appendSiteDataRows(lines, report);
  }
  return `${lines.join("\n")}\n`;
}
