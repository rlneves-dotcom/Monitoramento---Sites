import {
  csvEscapeCell,
  neutralizeCsvFormula,
} from "@/lib/incident-evidence-export";
import {
  alertKindLabel,
  listAlertsForUser,
  type AlertKindFilter,
  type AlertReadFilter,
} from "@/lib/alerts";
import { listSitesForOrg } from "@/lib/sites";

/** Colunas mínimas do GO SPRINT-082. */
export const AVISOS_LIST_CSV_HEADER = "id,site,tipo,lido,criadoEm";

export type AvisosListCsvRow = {
  id: string;
  siteName: string;
  kindLabel: string;
  readLabel: string;
  createdAtIso: string;
};

/** UTF-8 sem BOM; vazio → só cabeçalho; fórmulas neutralizadas. */
export function buildAvisosListCsv(rows: AvisosListCsvRow[]): string {
  const lines: string[] = [AVISOS_LIST_CSV_HEADER];
  for (const row of rows) {
    const cells = [
      neutralizeCsvFormula(row.id),
      neutralizeCsvFormula(row.siteName),
      neutralizeCsvFormula(row.kindLabel),
      neutralizeCsvFormula(row.readLabel),
      neutralizeCsvFormula(row.createdAtIso),
    ].map((c) => csvEscapeCell(String(c)));
    lines.push(cells.join(","));
  }
  return lines.join("\n") + "\n";
}

export function avisosListCsvFilename(organizationId: string): string {
  return `avisos-${organizationId.slice(0, 8)}.csv`;
}

/**
 * Mesmo escopo da caixa: membership + filtros de leitura/site/tipo.
 * Isolado por organizationId|userId (listAlertsForUser).
 */
export async function listAvisosForCsvExport(
  userId: string,
  organizationId: string,
  options?: {
    filtro?: AlertReadFilter;
    siteId?: string | null;
    tipo?: AlertKindFilter | null;
  },
): Promise<AvisosListCsvRow[]> {
  const filtro = options?.filtro ?? "all";
  const [alerts, sites] = await Promise.all([
    listAlertsForUser(userId, organizationId, filtro, {
      siteId: options?.siteId,
      kind: options?.tipo,
    }),
    listSitesForOrg(userId, organizationId),
  ]);

  const siteNameById = new Map(sites.map((s) => [s.id, s.name]));

  return alerts.map((a) => ({
    id: a.id,
    siteName: siteNameById.get(a.siteId) ?? a.siteId,
    kindLabel: alertKindLabel(a.kind),
    readLabel: a.readAt ? "sim" : "nao",
    createdAtIso: a.createdAt.toISOString(),
  }));
}
