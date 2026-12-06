import type { Site } from "@prisma/client";
import type { SiteHealthHomeRow } from "@/lib/health-home-summary";
import type { SiteHealthSummary } from "@/lib/health";
import { buildSiteHealthHomeRow } from "@/lib/health-home-summary";

export const COMPARE_MIN_SITES = 2;
export const COMPARE_MAX_SITES = 4;

export const MICROCOPY_COMPARE = {
  title: "Comparação de saúde entre sites",
  hint: "Somente resumos locais já gravados — sem verificação sob demanda. Lacuna de dados não classifica saúde.",
  openLink: "Comparar saúde",
  /** Cabeçalho `/sites` quando há menos de 2 ativos elegíveis (SPRINT-064). */
  headerNeedTwo: "A comparação requer pelo menos dois sites ativos.",
  selectLabel: "Selecione de 2 a 4 sites ativos",
  searchLabel: "Buscar por nome",
  searchPlaceholder: "Filtrar sites…",
  emptyTooFew:
    "É necessário ter pelo menos dois sites ativos na organização para comparar.",
  needSelection: "Selecione de 2 a 4 sites para ver a comparação lado a lado.",
  limitReached: "Limite de 4 sites atingido.",
  unavailable: "Resumo de saúde indisponível",
  missing: "Resumo ausente (sem observação registrada)",
  inactiveExcluded: "Sites inativos não entram na comparação.",
  backToSites: "Voltar aos sites",
  selectedOrder: "Ordem de seleção",
} as const;

/** Atalho do cabeçalho `/sites`: só com ≥ COMPARE_MIN_SITES ativos. */
export function canShowCompareShortcut(
  sites: Pick<Site, "id" | "name" | "active">[],
): boolean {
  return listComparableSiteOptions(sites).length >= COMPARE_MIN_SITES;
}

export type ComparableSiteOption = {
  id: string;
  name: string;
};

/** Sites ativos, ordenados por nome ASC e id ASC. */
export function listComparableSiteOptions(
  sites: Pick<Site, "id" | "name" | "active">[],
): ComparableSiteOption[] {
  return sites
    .filter((s) => s.active)
    .map((s) => ({ id: s.id, name: s.name }))
    .sort((a, b) => {
      const byName = a.name.localeCompare(b.name, "pt-BR");
      if (byName !== 0) return byName;
      return a.id.localeCompare(b.id);
    });
}

/** Filtro local por nome (case-insensitive). */
export function filterComparableSitesByName(
  options: ComparableSiteOption[],
  query: string,
): ComparableSiteOption[] {
  const q = query.trim().toLocaleLowerCase("pt-BR");
  if (!q) return options;
  return options.filter((o) =>
    o.name.toLocaleLowerCase("pt-BR").includes(q),
  );
}

/**
 * Resolve seleção na ordem informada; ignora ids fora do conjunto elegível;
 * limita a COMPARE_MAX_SITES.
 */
export function resolveCompareSelection(
  requestedIds: string[],
  eligible: ComparableSiteOption[],
): ComparableSiteOption[] {
  const byId = new Map(eligible.map((o) => [o.id, o]));
  const seen = new Set<string>();
  const out: ComparableSiteOption[] = [];
  for (const id of requestedIds) {
    if (seen.has(id)) continue;
    const opt = byId.get(id);
    if (!opt) continue;
    seen.add(id);
    out.push(opt);
    if (out.length >= COMPARE_MAX_SITES) break;
  }
  return out;
}

export type CompareColumn = {
  siteId: string;
  siteName: string;
  /** null = indisponível (falha ao obter resumo) */
  row: SiteHealthHomeRow | null;
  summaryAbsent: boolean;
};

export function buildCompareColumns(
  selected: ComparableSiteOption[],
  summaries: Map<string, SiteHealthSummary>,
  now = new Date(),
): CompareColumn[] {
  return selected.map((opt) => {
    const summary = summaries.get(opt.id);
    if (!summary) {
      return {
        siteId: opt.id,
        siteName: opt.name,
        row: null,
        summaryAbsent: false,
      };
    }
    const row = buildSiteHealthHomeRow(summary, now);
    const summaryAbsent =
      row.freshness.kind === "MISSING" && !row.classificationCode;
    return {
      siteId: opt.id,
      siteName: opt.name,
      row,
      summaryAbsent,
    };
  });
}

export function canAddAnotherSelection(selectedCount: number): boolean {
  return selectedCount < COMPARE_MAX_SITES;
}
