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
} as const;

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
  const startUtc = saoPauloMidnightUtc(year, month, 1);
  const nextYear = month === 12 ? year + 1 : year;
  const nextMonth = month === 12 ? 1 : month + 1;
  const endUtc = saoPauloMidnightUtc(nextYear, nextMonth, 1);
  const label = `${String(month).padStart(2, "0")}/${year} (${USAGE_TZ})`;
  return { year, month, startUtc, endUtc, label };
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
