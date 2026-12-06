import {
  csvEscapeCell,
  neutralizeCsvFormula,
} from "@/lib/incident-evidence-export";
import {
  buildSiteHealthHomeRow,
  computeObservationFreshness,
} from "@/lib/health-home-summary";
import { getOrgHealthSummaries } from "@/lib/health";
import { listSitesForOrg } from "@/lib/sites";
import { sortSitesByHealthFailureFirst } from "@/lib/sites-health-filter";

export const MICROCOPY_SITES_LIST_EXPORT = {
  download: "Exportar CSV",
  hint: "O CSV inclui todos os sites da lista, independentemente da busca ou dos filtros.",
} as const;

/** Cabeçalho PT na ordem do GO SPRINT-063. */
export const SITES_LIST_CSV_HEADER = "Nome,URL,Classificação,Atualidade";

export type SitesListCsvRow = {
  name: string;
  urlDisplay: string;
  classificationLabel: string;
  freshnessLabel: string;
};

/** UTF-8 sem BOM; vazio → só cabeçalho; fórmulas neutralizadas em todos os campos. */
export function buildSitesListCsv(rows: SitesListCsvRow[]): string {
  const lines: string[] = [SITES_LIST_CSV_HEADER];
  for (const row of rows) {
    const cells = [
      neutralizeCsvFormula(row.name),
      neutralizeCsvFormula(row.urlDisplay),
      neutralizeCsvFormula(row.classificationLabel),
      neutralizeCsvFormula(row.freshnessLabel),
    ].map((c) => csvEscapeCell(String(c)));
    lines.push(cells.join(","));
  }
  return lines.join("\n") + "\n";
}

export function sitesListCsvFilename(organizationId: string): string {
  return `sites-${organizationId.slice(0, 8)}.csv`;
}

/**
 * Mesmo escopo de `/sites`: membership + sites da org + saúde local.
 * Ordem alinhada à lista (falha primeiro). Filtros/busca da UI não aplicam.
 */
export async function listSitesForCsvExport(
  userId: string,
  organizationId: string,
): Promise<SitesListCsvRow[]> {
  const [sites, healthMap] = await Promise.all([
    listSitesForOrg(userId, organizationId),
    getOrgHealthSummaries(userId, organizationId),
  ]);

  const ordered = sortSitesByHealthFailureFirst(
    sites.map((site) => {
      const health = healthMap.get(site.id);
      const homeRow = health ? buildSiteHealthHomeRow(health) : null;
      return {
        siteId: site.id,
        classificationCode: homeRow?.classificationCode ?? null,
      };
    }),
  );

  const byId = new Map(sites.map((s) => [s.id, s]));
  const rows: SitesListCsvRow[] = [];
  for (const entry of ordered) {
    const site = byId.get(entry.siteId);
    if (!site) continue;
    const health = healthMap.get(site.id);
    const homeRow = health ? buildSiteHealthHomeRow(health) : null;
    const freshness = homeRow
      ? homeRow.freshness
      : computeObservationFreshness(null);
    rows.push({
      name: site.name,
      urlDisplay: site.urlDisplay,
      classificationLabel: homeRow?.classificationLabel ?? "",
      freshnessLabel: freshness.label,
    });
  }
  return rows;
}
