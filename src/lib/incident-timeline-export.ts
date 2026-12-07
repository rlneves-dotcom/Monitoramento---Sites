import {
  csvEscapeCell,
  neutralizeCsvFormula,
} from "@/lib/incident-evidence-export";
import {
  getIncidentUnifiedTimeline,
  type IncidentTimelineItem,
  type IncidentTimelineView,
} from "@/lib/incident-timeline";

export const MICROCOPY_TIMELINE_EXPORT = {
  download: "Exportar linha do tempo (CSV)",
  hint: "Download local autenticado — mesma sequência unificada do incidente. Sem rede de saída.",
} as const;

export const TIMELINE_CSV_HEADER = "type,at,origin,summary,statusLabel,id";

/** CSV da timeline unificada — ordem dos itens preservada; at em ISO-8601 UTC. */
export function buildIncidentTimelineCsv(
  items: IncidentTimelineItem[],
): string {
  const lines: string[] = [TIMELINE_CSV_HEADER];
  for (const item of items) {
    const cells = [
      item.type,
      item.at.toISOString(),
      neutralizeCsvFormula(item.origin),
      neutralizeCsvFormula(item.summary),
      neutralizeCsvFormula(item.statusLabel ?? ""),
      item.id,
    ].map((c) => csvEscapeCell(String(c)));
    lines.push(cells.join(","));
  }
  return lines.join("\n") + "\n";
}

export function timelineCsvFilename(incidentId: string): string {
  return `timeline-${incidentId.slice(0, 8)}.csv`;
}

/**
 * Exportação autenticada por membership — mesma fonte e filtros da timeline
 * (avisos só do userId). Sem rede.
 */
export async function getIncidentTimelineExport(
  userId: string,
  organizationId: string,
  siteId: string,
  incidentId: string,
): Promise<IncidentTimelineView> {
  return getIncidentUnifiedTimeline(
    userId,
    organizationId,
    siteId,
    incidentId,
  );
}
