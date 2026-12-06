import {
  csvEscapeCell,
  neutralizeCsvFormula,
} from "@/lib/incident-evidence-export";
import { prisma } from "@/lib/db";
import { requireMembership } from "@/lib/org";

export const MICROCOPY_PREF_HISTORY_EXPORT = {
  download: "Exportar histórico (CSV)",
  hint: "Download local autenticado — todo o histórico de preferências desta organização. Sem rede de saída.",
} as const;

export const PREF_HISTORY_CSV_HEADER =
  "createdAt,preferenceKey,previousValue,newValue,siteId";

export type PrefHistoryCsvRow = {
  createdAt: Date;
  preferenceKey: string;
  previousValue: boolean;
  newValue: boolean;
  siteId: string | null;
};

/** CSV — mais recente primeiro; siteId ausente = vazio; UTF-8 sem BOM. */
export function buildAlertPreferenceHistoryCsv(
  rows: PrefHistoryCsvRow[],
): string {
  const lines: string[] = [PREF_HISTORY_CSV_HEADER];
  for (const row of rows) {
    const cells = [
      row.createdAt.toISOString(),
      neutralizeCsvFormula(row.preferenceKey),
      row.previousValue ? "true" : "false",
      row.newValue ? "true" : "false",
      neutralizeCsvFormula(row.siteId ?? ""),
    ].map((c) => csvEscapeCell(String(c)));
    lines.push(cells.join(","));
  }
  return lines.join("\n") + "\n";
}

export function alertPreferenceHistoryCsvFilename(
  organizationId: string,
): string {
  return `preferencias-avisos-${organizationId.slice(0, 8)}.csv`;
}

/**
 * Todo o histórico elegível do usuário na org (sem limite de página).
 * Membership; ordem createdAt desc, id desc.
 */
export async function listAlertPreferenceHistoryForExport(
  userId: string,
  organizationId: string,
): Promise<PrefHistoryCsvRow[]> {
  await requireMembership(userId, organizationId);
  const rows = await prisma.alertPreferenceChange.findMany({
    where: { organizationId, userId },
    orderBy: [{ createdAt: "desc" }, { id: "desc" }],
    select: {
      createdAt: true,
      preferenceKey: true,
      previousValue: true,
      newValue: true,
      siteId: true,
    },
  });
  return rows;
}
