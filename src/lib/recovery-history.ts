import type { SiteIncident } from "@prisma/client";
import { prisma } from "@/lib/db";
import { INCIDENT_STATUS } from "@/lib/health";
import { requireMembership } from "@/lib/org";

export const RECOVERY_PAGE_SIZE = 20;

export const MICROCOPY_RECOVERY = {
  title: "Histórico de recuperações observadas",
  empty: "Nenhuma recuperação observada para este site.",
  hint: "O monitoramento voltou a observar o site disponível. Essa observação, por si só, não comprova a resolução da causa do incidente.",
  loadMore: "Carregar mais",
  recoveredAt: "Recuperação observada em",
} as const;

export type RecoveryHistoryPage = {
  items: SiteIncident[];
  total: number;
  limit: number;
  hasMore: boolean;
};

/** Ordenação GO: recoveredAt desc, desempate estável por id desc. */
export function sortRecoveredIncidents(
  incidents: SiteIncident[],
): SiteIncident[] {
  return [...incidents]
    .filter(
      (i) =>
        i.status === INCIDENT_STATUS.RECOVERED &&
        i.recoveredAt != null &&
        !Number.isNaN(i.recoveredAt.getTime()),
    )
    .sort((a, b) => {
      const ta = a.recoveredAt!.getTime();
      const tb = b.recoveredAt!.getTime();
      if (tb !== ta) return tb - ta;
      return b.id.localeCompare(a.id);
    });
}

export function paginateRecoveredIncidents(
  sorted: SiteIncident[],
  limit: number,
): RecoveryHistoryPage {
  const safeLimit = Math.max(RECOVERY_PAGE_SIZE, limit);
  const items = sorted.slice(0, safeLimit);
  return {
    items,
    total: sorted.length,
    limit: safeLimit,
    hasMore: sorted.length > safeLimit,
  };
}

/**
 * Histórico autenticado por site (SPRINT-029).
 * Authz: membership + site na organização em toda chamada (inclui “carregar mais”).
 */
export async function listRecoveryHistoryForSite(
  userId: string,
  organizationId: string,
  siteId: string,
  options?: { limit?: number },
): Promise<RecoveryHistoryPage> {
  await requireMembership(userId, organizationId);
  const site = await prisma.site.findFirst({
    where: { id: siteId, organizationId },
    select: { id: true },
  });
  if (!site) throw new Error("SITE_NOT_FOUND");

  const requested = options?.limit ?? RECOVERY_PAGE_SIZE;
  const limit = Math.max(
    RECOVERY_PAGE_SIZE,
    Number.isFinite(requested) ? Math.floor(requested) : RECOVERY_PAGE_SIZE,
  );

  const where = {
    organizationId,
    siteId,
    status: INCIDENT_STATUS.RECOVERED,
    recoveredAt: { not: null },
  };

  const [total, items] = await Promise.all([
    prisma.siteIncident.count({ where }),
    prisma.siteIncident.findMany({
      where,
      orderBy: [{ recoveredAt: "desc" }, { id: "desc" }],
      take: limit,
    }),
  ]);

  return {
    items,
    total,
    limit,
    hasMore: total > limit,
  };
}

export function nextRecoveryLimit(currentLimit: number): number {
  return Math.max(RECOVERY_PAGE_SIZE, currentLimit) + RECOVERY_PAGE_SIZE;
}

export function parseRecoveryLimit(raw: string | undefined): number {
  if (!raw) return RECOVERY_PAGE_SIZE;
  const n = Number.parseInt(raw, 10);
  if (!Number.isFinite(n) || n < RECOVERY_PAGE_SIZE) return RECOVERY_PAGE_SIZE;
  // teto defensivo para evitar abuso de query
  return Math.min(n, 500);
}
