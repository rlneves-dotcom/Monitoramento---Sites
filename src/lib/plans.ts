import { prisma } from "@/lib/db";
import { requireMembership } from "@/lib/org";
import {
  DEFAULT_PLAN_CODE,
  type PlanCode,
  formatPriceBrl,
  getPlanDefinition,
} from "@/lib/plans/catalog";

export {
  DEFAULT_PLAN_CODE,
  PLAN_CATALOG,
  PLAN_CATALOG_VERSION,
  NOT_DEFINED,
  formatPriceBrl,
  getPlanDefinition,
  listAssignablePlans,
} from "@/lib/plans/catalog";

export const MICROCOPY_PLAN = {
  title: "Plano e limites",
  noCharge: "Sem cobrança real neste ambiente.",
  overLimit:
    "Sua organização está acima do limite de sites ativos. Desative sites até regularizar; criar ou reativar fica bloqueado.",
  legacy:
    "Limite legado preservado (CUSTOM_LEGACY). Regularize escolhendo um plano do catálogo.",
  changed: "Plano atualizado.",
  enterpriseParams: "Parâmetros Enterprise salvos.",
  notOwner: "Somente o owner da organização pode alterar o plano.",
  enterpriseNeedsSites:
    "Enterprise exige um limite efetivo de sites explícito e válido (mínimo 1).",
  unknownPlan: "Plano não reconhecido no catálogo.",
} as const;

export type OrgPlanView = {
  planCode: string;
  planName: string;
  priceLabel: string;
  maxSites: number;
  maxInvestigationsPerMonth: number;
  activeCount: number;
  overLimit: boolean;
  atLimit: boolean;
  planLegacyCustom: boolean;
  catalogNotes?: string;
};

function requireOwner(
  role: string,
): asserts role is "owner" {
  if (role !== "owner") {
    throw new Error("PLAN_NOT_OWNER");
  }
}

export async function getOrgPlanView(
  userId: string,
  organizationId: string,
): Promise<OrgPlanView> {
  await requireMembership(userId, organizationId);
  const org = await prisma.organization.findUniqueOrThrow({
    where: { id: organizationId },
  });
  const activeCount = await prisma.site.count({
    where: {
      organizationId,
      active: true,
      hostnameNormalized: { not: "127.0.0.1" },
    },
  });
  const def = getPlanDefinition(org.planCode);
  return {
    planCode: org.planCode,
    planName: def?.name ?? org.planCode,
    priceLabel: formatPriceBrl(def?.priceMonthlyBrl ?? null),
    maxSites: org.maxSites,
    maxInvestigationsPerMonth: org.maxInvestigationsPerMonth,
    activeCount,
    overLimit: activeCount > org.maxSites,
    atLimit: activeCount >= org.maxSites,
    planLegacyCustom: org.planLegacyCustom,
    catalogNotes: def?.notes,
  };
}

/** Aplica plano do catálogo; Enterprise exige maxSites explícito. */
export async function assignPlan(
  userId: string,
  organizationId: string,
  planCode: string,
  opts?: { maxSites?: number; maxInvestigationsPerMonth?: number },
) {
  const membership = await requireMembership(userId, organizationId);
  requireOwner(membership.role);

  const def = getPlanDefinition(planCode);
  if (!def || planCode === "CUSTOM_LEGACY") {
    throw new Error("PLAN_UNKNOWN");
  }

  let nextMaxSites: number;
  let nextInvestigations: number;
  const legacy = false;

  if (def.code === "ENTERPRISE") {
    const sites = opts?.maxSites;
    if (sites == null || !Number.isInteger(sites) || sites < 1) {
      throw new Error("PLAN_ENTERPRISE_SITES_REQUIRED");
    }
    nextMaxSites = sites;
    nextInvestigations =
      opts?.maxInvestigationsPerMonth != null &&
      Number.isInteger(opts.maxInvestigationsPerMonth) &&
      opts.maxInvestigationsPerMonth >= 0
        ? opts.maxInvestigationsPerMonth
        : 0;
  } else {
    if (def.maxSites == null || def.maxInvestigationsPerMonth == null) {
      throw new Error("PLAN_UNKNOWN");
    }
    nextMaxSites = def.maxSites;
    nextInvestigations = def.maxInvestigationsPerMonth;
  }

  return prisma.$transaction(async (tx) => {
    await tx.$queryRaw`SELECT id FROM "Organization" WHERE id = ${organizationId} FOR UPDATE`;
    const org = await tx.organization.findUniqueOrThrow({
      where: { id: organizationId },
    });

    const updated = await tx.organization.update({
      where: { id: organizationId },
      data: {
        planCode: def.code,
        maxSites: nextMaxSites,
        maxInvestigationsPerMonth: nextInvestigations,
        planLegacyCustom: legacy,
      },
    });

    await tx.planChangeEvent.create({
      data: {
        organizationId,
        actorUserId: userId,
        action: "ASSIGN_PLAN",
        fromPlanCode: org.planCode,
        toPlanCode: def.code,
        fromMaxSites: org.maxSites,
        toMaxSites: nextMaxSites,
        fromMaxInvestigations: org.maxInvestigationsPerMonth,
        toMaxInvestigations: nextInvestigations,
      },
    });

    return updated;
  });
}

/** Migração idempotente: maxSites=3 → DEVELOPER; demais → CUSTOM_LEGACY preservando limite. */
export async function migrateOrganizationsToPlans(actorUserId: string) {
  const orgs = await prisma.organization.findMany();
  let migrated = 0;
  let legacy = 0;
  let skipped = 0;

  for (const org of orgs) {
    // Idempotente: já alinhado ao catálogo ou legado registrado
    if (org.planCode === "CUSTOM_LEGACY" && org.planLegacyCustom) {
      skipped += 1;
      continue;
    }
    if (
      org.planCode &&
      org.planCode !== "CUSTOM_LEGACY" &&
      getPlanDefinition(org.planCode) &&
      !org.planLegacyCustom
    ) {
      const def = getPlanDefinition(org.planCode)!;
      if (def.code === "ENTERPRISE") {
        skipped += 1;
        continue;
      }
      if (
        def.maxSites === org.maxSites &&
        def.maxInvestigationsPerMonth === org.maxInvestigationsPerMonth
      ) {
        skipped += 1;
        continue;
      }
    }

    if (org.maxSites === 3) {
      const def = getPlanDefinition(DEFAULT_PLAN_CODE)!;
      await prisma.$transaction(async (tx) => {
        await tx.$queryRaw`SELECT id FROM "Organization" WHERE id = ${org.id} FOR UPDATE`;
        await tx.organization.update({
          where: { id: org.id },
          data: {
            planCode: DEFAULT_PLAN_CODE,
            maxSites: def.maxSites!,
            maxInvestigationsPerMonth: def.maxInvestigationsPerMonth!,
            planLegacyCustom: false,
          },
        });
        await tx.planChangeEvent.create({
          data: {
            organizationId: org.id,
            actorUserId,
            action: "MIGRATE_PLAN",
            fromPlanCode: org.planCode,
            toPlanCode: DEFAULT_PLAN_CODE,
            fromMaxSites: org.maxSites,
            toMaxSites: def.maxSites!,
            fromMaxInvestigations: org.maxInvestigationsPerMonth,
            toMaxInvestigations: def.maxInvestigationsPerMonth!,
            note: "migração sprint-005 maxSites=3→DEVELOPER",
          },
        });
      });
      migrated += 1;
    } else {
      await prisma.$transaction(async (tx) => {
        await tx.$queryRaw`SELECT id FROM "Organization" WHERE id = ${org.id} FOR UPDATE`;
        await tx.organization.update({
          where: { id: org.id },
          data: {
            planCode: "CUSTOM_LEGACY",
            // preserva maxSites e maxInvestigationsPerMonth
            planLegacyCustom: true,
          },
        });
        await tx.planChangeEvent.create({
          data: {
            organizationId: org.id,
            actorUserId,
            action: "MIGRATE_PLAN",
            fromPlanCode: org.planCode,
            toPlanCode: "CUSTOM_LEGACY",
            fromMaxSites: org.maxSites,
            toMaxSites: org.maxSites,
            fromMaxInvestigations: org.maxInvestigationsPerMonth,
            toMaxInvestigations: org.maxInvestigationsPerMonth,
            note: "migração sprint-005 limite legado preservado",
          },
        });
      });
      legacy += 1;
    }
  }

  return { migrated, legacy, skipped, total: orgs.length };
}

export function planErrorMessage(code: string): string | null {
  switch (code) {
    case "PLAN_NOT_OWNER":
      return MICROCOPY_PLAN.notOwner;
    case "PLAN_UNKNOWN":
      return MICROCOPY_PLAN.unknownPlan;
    case "PLAN_ENTERPRISE_SITES_REQUIRED":
      return MICROCOPY_PLAN.enterpriseNeedsSites;
    case "FORBIDDEN_ORG":
      return "Você não tem acesso a esta organização.";
    default:
      return null;
  }
}

export type { PlanCode };
