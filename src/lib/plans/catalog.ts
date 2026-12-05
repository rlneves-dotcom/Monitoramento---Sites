/**
 * Catálogo versionado de planos — espelha docs/02-planos-e-financas.md.
 * Limites pendentes (páginas, retenção, alertas, render Free) = NOT_DEFINED.
 */

export const PLAN_CATALOG_VERSION = "2026-12-05-sprint-005";

export type PlanCode =
  | "FREE"
  | "ESSENTIAL"
  | "UPTIME"
  | "INTEGRITY"
  | "DEVELOPER_LITE"
  | "DEVELOPER"
  | "PROFESSIONAL"
  | "AGENCY"
  | "ENTERPRISE"
  | "CUSTOM_LEGACY";

export type PlanDefinition = {
  code: PlanCode;
  name: string;
  /** null = sob consulta / sem preço de catálogo */
  priceMonthlyBrl: number | null;
  /** null = parametrizável (Enterprise) ou indefinido (CUSTOM_LEGACY) */
  maxSites: number | null;
  maxInvestigationsPerMonth: number | null;
  notes?: string;
};

/** Marcador explícito para limites ainda não definidos no produto. */
export const NOT_DEFINED = undefined;

export const PLAN_CATALOG: readonly PlanDefinition[] = [
  {
    code: "FREE",
    name: "Free",
    priceMonthlyBrl: 0,
    maxSites: 1,
    maxInvestigationsPerMonth: 0,
    notes: "Renderização e evidências limitadas — limites pendentes (NOT_DEFINED).",
  },
  {
    code: "ESSENTIAL",
    name: "Essential",
    priceMonthlyBrl: 9.9,
    maxSites: 1,
    maxInvestigationsPerMonth: 0,
  },
  {
    code: "UPTIME",
    name: "Uptime",
    priceMonthlyBrl: 19.9,
    maxSites: 50,
    maxInvestigationsPerMonth: 0,
  },
  {
    code: "INTEGRITY",
    name: "Integrity",
    priceMonthlyBrl: 29.9,
    maxSites: 5,
    maxInvestigationsPerMonth: 0,
  },
  {
    code: "DEVELOPER_LITE",
    name: "Developer Lite",
    priceMonthlyBrl: 24.9,
    maxSites: 1,
    maxInvestigationsPerMonth: 3,
  },
  {
    code: "DEVELOPER",
    name: "Developer",
    priceMonthlyBrl: 69.9,
    maxSites: 3,
    maxInvestigationsPerMonth: 10,
  },
  {
    code: "PROFESSIONAL",
    name: "Professional",
    priceMonthlyBrl: 149.9,
    maxSites: 10,
    maxInvestigationsPerMonth: 30,
  },
  {
    code: "AGENCY",
    name: "Agency",
    priceMonthlyBrl: 349.9,
    maxSites: 30,
    maxInvestigationsPerMonth: 60,
  },
  {
    code: "ENTERPRISE",
    name: "Enterprise",
    priceMonthlyBrl: null,
    maxSites: null,
    maxInvestigationsPerMonth: null,
    notes: "Sob consulta; limites parametrizáveis por organização.",
  },
] as const;

export const DEFAULT_PLAN_CODE: PlanCode = "DEVELOPER";

export function getPlanDefinition(code: string): PlanDefinition | undefined {
  return PLAN_CATALOG.find((p) => p.code === code);
}

export function listAssignablePlans(): PlanDefinition[] {
  return PLAN_CATALOG.filter((p) => p.code !== "CUSTOM_LEGACY");
}

export function formatPriceBrl(price: number | null): string {
  if (price === null) return "Sob consulta";
  return price.toLocaleString("pt-BR", {
    style: "currency",
    currency: "BRL",
  });
}
