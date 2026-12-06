import { prisma } from "@/lib/db";
import { INCIDENT_STATUS } from "@/lib/health";
import { requireMembership } from "@/lib/org";

export const MICROCOPY_OPEN_INCIDENTS = {
  zero: "Nenhum incidente aberto",
  unavailable: "Contagem de incidentes indisponível",
} as const;

export type OpenIncidentsView =
  | { status: "OK"; count: number }
  | { status: "UNAVAILABLE" };

export const OPEN_INCIDENTS_BADGE_CAP = 99;

/** Formata contagem para badge; 99+ além do limite. */
export function formatOpenIncidentsBadgeCount(count: number): string {
  if (count > OPEN_INCIDENTS_BADGE_CAP) {
    return `${OPEN_INCIDENTS_BADGE_CAP}+`;
  }
  return String(count);
}

/** Aria com total exato (mesmo quando o visual é 99+). */
export function openIncidentsBadgeAriaLabel(count: number): string {
  return count === 1
    ? "1 incidente aberto"
    : `${count} incidentes abertos`;
}

/**
 * Contagem de incidentes OPEN|CONFIRMED da org ativa.
 * OK + count (inclui zero), ou UNAVAILABLE se membership/consulta falhar.
 */
export async function countOpenIncidents(
  userId: string,
  organizationId: string,
): Promise<OpenIncidentsView> {
  try {
    await requireMembership(userId, organizationId);
    const count = await prisma.siteIncident.count({
      where: {
        organizationId,
        status: {
          in: [INCIDENT_STATUS.OPEN, INCIDENT_STATUS.CONFIRMED],
        },
      },
    });
    return { status: "OK", count };
  } catch {
    return { status: "UNAVAILABLE" };
  }
}
