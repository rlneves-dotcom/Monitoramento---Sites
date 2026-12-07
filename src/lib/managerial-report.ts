import type { SiteAvailabilityMetrics } from "@/lib/availability-metrics";
import {
  MICROCOPY_REPORT,
  type OrgHealthExport,
  type SiteHealthReport,
} from "@/lib/health-report";
import { requireMembership } from "@/lib/org";

export const MICROCOPY_MANAGERIAL = {
  title: "Visão gerencial",
  hint: "Priorização por falhas observadas no período — sem perdas em R$ nem compromisso de SLA.",
  adminOnly: "Disponível apenas para administradores da organização.",
  emptyOrg: "Nenhum site elegível nesta organização.",
  insufficient: "Dados insuficientes",
  rateZero: "0%",
  exportCsv: "Exportar CSV gerencial",
  colSite: "Site",
  colValid: "Verificações válidas",
  colFailures: "Falhas",
  colRate: "Taxa de falha",
  colState: "Estado",
  orgTotals: "Totais da organização",
  integrityNote:
    "Integridade neste recorte: apenas sinalização de dados insuficientes (sem pontuação).",
} as const;

/** Administrador da org = owner (gestão de equipe/plano). */
export function isOrgAdministrator(role: string): boolean {
  return role === "owner";
}

export async function requireOrgAdministrator(
  userId: string,
  organizationId: string,
) {
  const membership = await requireMembership(userId, organizationId);
  if (!isOrgAdministrator(membership.role)) {
    throw new Error("FORBIDDEN_ROLE");
  }
  return membership;
}

export type ManagerialRateState =
  | "HAS_RATE"
  | "INSUFFICIENT"
  | "EMPTY_ORG";

export type SiteManagerialRow = {
  siteId: string;
  siteName: string;
  validChecks: number;
  failures: number;
  /** 0–100 quando HAS_RATE; null quando insuficiente. */
  failureRatePercent: number | null;
  rateState: Exclude<ManagerialRateState, "EMPTY_ORG">;
};

export type OrgManagerialReport = {
  organizationId: string;
  organizationName: string;
  windowStart: Date;
  windowEnd: Date;
  emptyOrg: boolean;
  sites: SiteManagerialRow[];
  orgTotals: {
    validChecks: number;
    failures: number;
    failureRatePercent: number | null;
    rateState: ManagerialRateState;
  };
};

/**
 * Verificações válidas = conclusivas fora de manutenção (denominador de produto 014/015).
 * Falhas = válidas que não são UP.
 */
export function countsFromSiteMetrics(
  metrics: SiteAvailabilityMetrics,
): { validChecks: number; failures: number } {
  let validChecks = 0;
  let productUp = 0;
  for (const src of metrics.bySource) {
    validChecks += src.productConclusiveCount;
    productUp += src.productUpCount;
  }
  const failures = Math.max(0, validChecks - productUp);
  return { validChecks, failures };
}

export function failureRatePercent(
  validChecks: number,
  failures: number,
): { rateState: Exclude<ManagerialRateState, "EMPTY_ORG">; failureRatePercent: number | null } {
  if (validChecks <= 0) {
    return { rateState: "INSUFFICIENT", failureRatePercent: null };
  }
  return {
    rateState: "HAS_RATE",
    failureRatePercent: (100 * failures) / validChecks,
  };
}

function compareManagerialRows(a: SiteManagerialRow, b: SiteManagerialRow): number {
  const aHas = a.validChecks > 0 ? 1 : 0;
  const bHas = b.validChecks > 0 ? 1 : 0;
  if (aHas !== bHas) return bHas - aHas;

  const aFail = a.failures > 0 ? 1 : 0;
  const bFail = b.failures > 0 ? 1 : 0;
  if (aFail !== bFail) return bFail - aFail;

  if (aHas && aFail) {
    const ar = a.failureRatePercent ?? 0;
    const br = b.failureRatePercent ?? 0;
    if (br !== ar) return br - ar;
    if (b.failures !== a.failures) return b.failures - a.failures;
  }

  const byName = a.siteName.localeCompare(b.siteName, "pt-BR");
  if (byName !== 0) return byName;
  return a.siteId.localeCompare(b.siteId);
}

export function buildSiteManagerialRow(report: SiteHealthReport): SiteManagerialRow {
  const { validChecks, failures } = countsFromSiteMetrics(report.metrics);
  const rate = failureRatePercent(validChecks, failures);
  return {
    siteId: report.siteId,
    siteName: report.siteName,
    validChecks,
    failures,
    failureRatePercent: rate.failureRatePercent,
    rateState: rate.rateState,
  };
}

/**
 * Visão gerencial a partir do consolidado 015 (mesmos sites, mesma janela).
 * Ordenação: falhas (taxa desc, qtd desc) → zero falhas com válidas → sem válidas;
 * empate por nome e id.
 */
export function buildOrgManagerialReport(
  exportData: OrgHealthExport,
): OrgManagerialReport {
  const sites = exportData.reports.map(buildSiteManagerialRow).sort(compareManagerialRows);

  const emptyOrg = exportData.siteCount === 0;
  let validChecks = 0;
  let failures = 0;
  for (const row of sites) {
    validChecks += row.validChecks;
    failures += row.failures;
  }

  let orgRateState: ManagerialRateState;
  let orgRate: number | null;
  if (emptyOrg) {
    orgRateState = "EMPTY_ORG";
    orgRate = null;
  } else {
    const r = failureRatePercent(validChecks, failures);
    orgRateState = r.rateState;
    orgRate = r.failureRatePercent;
  }

  return {
    organizationId: exportData.organizationId,
    organizationName: exportData.organizationName,
    windowStart: exportData.windowStart,
    windowEnd: exportData.windowEnd,
    emptyOrg,
    sites,
    orgTotals: {
      validChecks,
      failures,
      failureRatePercent: orgRate,
      rateState: orgRateState,
    },
  };
}

export function formatFailureRateDisplay(row: {
  rateState: ManagerialRateState;
  failureRatePercent: number | null;
}): string {
  if (row.rateState === "EMPTY_ORG") return MICROCOPY_MANAGERIAL.emptyOrg;
  if (row.rateState === "INSUFFICIENT" || row.failureRatePercent == null) {
    return MICROCOPY_MANAGERIAL.insufficient;
  }
  if (row.failureRatePercent === 0) return MICROCOPY_MANAGERIAL.rateZero;
  return `${row.failureRatePercent.toFixed(1)}%`;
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
  "site_id,site_name,valid_checks,failures,failure_rate_percent,rate_state";

/**
 * CSV gerencial: mesmo período, ordem e estados da UI.
 * Taxa vazia quando insuficiente; organização vazia = só cabeçalho + metadados.
 */
export function buildOrgManagerialCsv(report: OrgManagerialReport): string {
  const lines: string[] = [];
  lines.push(`# organization=${csvEscape(report.organizationName)}`);
  lines.push(`# site_count=${report.sites.length}`);
  lines.push(
    `# interval_utc=${isoUtc(report.windowStart)}/${isoUtc(report.windowEnd)}`,
  );
  lines.push(`# timezone_display=${MICROCOPY_REPORT.tz}`);
  lines.push(
    `# org_valid_checks=${report.orgTotals.validChecks}`,
  );
  lines.push(`# org_failures=${report.orgTotals.failures}`);
  lines.push(
    `# org_failure_rate_percent=${
      report.orgTotals.failureRatePercent == null
        ? ""
        : report.orgTotals.failureRatePercent.toFixed(4)
    }`,
  );
  lines.push(`# org_rate_state=${report.orgTotals.rateState}`);
  lines.push(CSV_HEADER);

  if (!report.emptyOrg) {
    for (const s of report.sites) {
      lines.push(
        row([
          s.siteId,
          s.siteName,
          s.validChecks,
          s.failures,
          s.failureRatePercent == null
            ? ""
            : s.failureRatePercent.toFixed(4),
          s.rateState,
        ]),
      );
    }
  }

  return `${lines.join("\n")}\n`;
}
