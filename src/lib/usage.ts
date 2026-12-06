import type { Membership } from "@prisma/client";
import { prisma } from "@/lib/db";
import { requireMembership } from "@/lib/org";
import { getOrgPlanView, type OrgPlanView } from "@/lib/plans";

export const USAGE_TZ = "America/Sao_Paulo" as const;

export const MICROCOPY_USAGE = {
  title: "Consumo e franquias",
  hint: "Medição local da organização. Atingir a franquia de investigações não gera cobrança nem excedentes automáticos.",
  period: "Período de apuração",
  sites: "Sites ativos",
  investigations: "Investigações no mês",
  atInvestigationLimit:
    "Franquia mensal de investigações atingida ou ultrapassada. Novas investigações seguem permitidas; sem cobrança automática.",
  ownerOnly: "Somente o owner da organização pode consultar o consumo detalhado.",
  investigationUnit:
    "Cada investigação conta uma vez pelo identificador persistido (criação). Retentativas e reprocessamentos do mesmo registro não somam de novo.",
  historyTitle: "Histórico de consumo (suporte)",
  historyHint:
    "Totais mensais recalculados a partir dos registros locais — sem faturas, preços, pagamentos ou cobrança. Somente leitura.",
  historyUnavailable: "Histórico indisponível",
  historyZero: "0",
  historyMonthsNote:
    "Mês corrente e seis meses-calendário anteriores (America/Sao_Paulo).",
} as const;

/** Mês corrente + 6 anteriores (SPRINT-034). */
export const USAGE_HISTORY_MONTH_COUNT = 7;

export type CivilMonthWindow = {
  year: number;
  month: number;
  /** Inclusive UTC instant = meia-noite SP do dia 1 */
  startUtc: Date;
  /** Exclusive UTC instant = meia-noite SP do dia 1 do mês seguinte */
  endUtc: Date;
  label: string;
};

export type OrgUsageView = OrgPlanView & {
  period: CivilMonthWindow;
  investigationCount: number;
  investigationsAtOrOverLimit: boolean;
};

export type MonthlyUsageStatus = "AVAILABLE" | "UNAVAILABLE";

export type MonthlyUsageRow = {
  period: CivilMonthWindow;
  status: MonthlyUsageStatus;
  /** Preenchido só quando AVAILABLE (0 permitido). */
  investigationCount: number | null;
};

export type OrgUsageHistoryView = {
  organizationId: string;
  months: MonthlyUsageRow[];
};

function requireOwner(role: string): asserts role is "owner" {
  if (role !== "owner") throw new Error("USAGE_NOT_OWNER");
}

function spParts(
  date: Date,
): { year: number; month: number; day: number } {
  const dtf = new Intl.DateTimeFormat("en-US", {
    timeZone: USAGE_TZ,
    year: "numeric",
    month: "numeric",
    day: "numeric",
  });
  const map = Object.fromEntries(
    dtf.formatToParts(date).map((p) => [p.type, p.value]),
  );
  return {
    year: Number(map.year),
    month: Number(map.month),
    day: Number(map.day),
  };
}

/**
 * Meia-noite civil em America/Sao_Paulo → instante UTC correspondente.
 * Virada lazy: só recalcula na consulta (sem job).
 */
export function saoPauloMidnightUtc(
  year: number,
  month: number,
  day: number,
): Date {
  // SP está em UTC−3 sem DST desde 2019; sonda curta para robustez.
  for (let utcHour = 0; utcHour <= 6; utcHour++) {
    const candidate = new Date(Date.UTC(year, month - 1, day, utcHour, 0, 0));
    const local = spParts(candidate);
    if (local.year === year && local.month === month && local.day === day) {
      const prev = new Date(candidate.getTime() - 1000);
      const prevLocal = spParts(prev);
      if (
        prevLocal.year !== year ||
        prevLocal.month !== month ||
        prevLocal.day !== day
      ) {
        return candidate;
      }
    }
  }
  return new Date(Date.UTC(year, month - 1, day, 3, 0, 0));
}

export function civilMonthWindowAmericaSaoPaulo(
  now: Date = new Date(),
): CivilMonthWindow {
  const { year, month } = spParts(now);
  return civilMonthWindowFromYearMonth(year, month);
}

export function civilMonthWindowFromYearMonth(
  year: number,
  month: number,
): CivilMonthWindow {
  const startUtc = saoPauloMidnightUtc(year, month, 1);
  const nextYear = month === 12 ? year + 1 : year;
  const nextMonth = month === 12 ? 1 : month + 1;
  const endUtc = saoPauloMidnightUtc(nextYear, nextMonth, 1);
  const label = `${String(month).padStart(2, "0")}/${year} (${USAGE_TZ})`;
  return { year, month, startUtc, endUtc, label };
}

/** Desloca N meses civis (delta negativo = passado). */
export function shiftCivilYearMonth(
  year: number,
  month: number,
  deltaMonths: number,
): { year: number; month: number } {
  const idx = year * 12 + (month - 1) + deltaMonths;
  const y = Math.floor(idx / 12);
  const m = (idx % 12) + 1;
  return { year: y, month: m };
}

/**
 * Lista mês corrente e (count-1) meses anteriores, do mais recente ao mais antigo.
 */
export function listCivilMonthWindowsEndingAt(
  now: Date,
  count: number = USAGE_HISTORY_MONTH_COUNT,
): CivilMonthWindow[] {
  const current = civilMonthWindowAmericaSaoPaulo(now);
  const windows: CivilMonthWindow[] = [];
  for (let i = 0; i < count; i++) {
    const { year, month } = shiftCivilYearMonth(
      current.year,
      current.month,
      -i,
    );
    windows.push(civilMonthWindowFromYearMonth(year, month));
  }
  return windows;
}

/**
 * Fonte cobre o mês se a organização já existia em algum instante do período
 * (createdAt < fim do mês). Meses anteriores à criação → indisponível.
 */
export function isUsageMonthCoveredBySource(
  window: CivilMonthWindow,
  organizationCreatedAt: Date,
): boolean {
  return organizationCreatedAt.getTime() < window.endUtc.getTime();
}

/**
 * Contagem única por id de investigação persistida no mês.
 * Fonte: MaintenanceRecommendation (proposta/investigação local SPRINT-028).
 * Falhas de criação não chegam aqui; o mesmo id não conta duas vezes.
 */
export async function countInvestigationsInMonth(
  organizationId: string,
  window: CivilMonthWindow,
): Promise<number> {
  return prisma.maintenanceRecommendation.count({
    where: {
      organizationId,
      createdAt: {
        gte: window.startUtc,
        lt: window.endUtc,
      },
    },
  });
}

/**
 * Painel de consumo: somente owner + membership válidos (validação no servidor).
 */
export async function getOrgUsageView(
  userId: string,
  organizationId: string,
  now: Date = new Date(),
): Promise<OrgUsageView> {
  const membership: Membership = await requireMembership(
    userId,
    organizationId,
  );
  requireOwner(membership.role);

  const period = civilMonthWindowAmericaSaoPaulo(now);
  const plan = await getOrgPlanView(userId, organizationId);
  const investigationCount = await countInvestigationsInMonth(
    organizationId,
    period,
  );

  return {
    ...plan,
    period,
    investigationCount,
    investigationsAtOrOverLimit:
      investigationCount >= plan.maxInvestigationsPerMonth,
  };
}

/**
 * Histórico mensal (corrente + 6): totais recalculados; sem snapshots.
 * Somente owner; reviewers recebem USAGE_NOT_OWNER.
 */
export async function getOrgUsageHistoryView(
  userId: string,
  organizationId: string,
  now: Date = new Date(),
): Promise<OrgUsageHistoryView> {
  const membership: Membership = await requireMembership(
    userId,
    organizationId,
  );
  requireOwner(membership.role);

  const org = await prisma.organization.findFirst({
    where: { id: organizationId },
    select: { id: true, createdAt: true },
  });
  if (!org) throw new Error("FORBIDDEN_ORG");

  const windows = listCivilMonthWindowsEndingAt(
    now,
    USAGE_HISTORY_MONTH_COUNT,
  );
  const months: MonthlyUsageRow[] = [];

  for (const period of windows) {
    if (!isUsageMonthCoveredBySource(period, org.createdAt)) {
      months.push({
        period,
        status: "UNAVAILABLE",
        investigationCount: null,
      });
      continue;
    }
    try {
      const investigationCount = await countInvestigationsInMonth(
        organizationId,
        period,
      );
      months.push({
        period,
        status: "AVAILABLE",
        investigationCount,
      });
    } catch {
      months.push({
        period,
        status: "UNAVAILABLE",
        investigationCount: null,
      });
    }
  }

  return { organizationId, months };
}
