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

export const MICROCOPY_REPORT = {
  title: "Relatório de saúde",
  hint: "Indicadores observacionais — sem compromisso de SLA.",
  tz: "America/Sao_Paulo",
  exportCsv: "Exportar CSV",
  noData: "NO_DATA",
  onlyInconclusive: "ONLY_INCONCLUSIVE",
} as const;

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

  // Filtra incidentes que realmente sobrepõem o período (abertos contam até agora)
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

/**
 * CSV autenticado — sem decisionNote/evidenceRef/IDs internos desnecessários.
 */
export function buildSiteHealthCsv(report: SiteHealthReport): string {
  const lines: string[] = [];
  lines.push(`# site=${csvEscape(report.siteName)}`);
  lines.push(
    `# interval_utc=${isoUtc(report.windowStart)}/${isoUtc(report.windowEnd)}`,
  );
  lines.push(`# timezone_display=${MICROCOPY_REPORT.tz}`);
  lines.push(
    "section,source_or_type,state_or_status,total,conclusive,inconclusive,maintenance_conclusive,availability_product,availability_raw,latency_avg_ms,observed_at_utc,availability_result_or_end,classification,in_maintenance,duration_ms",
  );

  for (const src of report.metrics.bySource) {
    const state =
      src.windowState === "NO_DATA"
        ? MICROCOPY_REPORT.noData
        : src.windowState === "ONLY_INCONCLUSIVE"
          ? MICROCOPY_REPORT.onlyInconclusive
          : "HAS_METRICS";
    lines.push(
      row([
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

  return `${lines.join("\n")}\n`;
}
