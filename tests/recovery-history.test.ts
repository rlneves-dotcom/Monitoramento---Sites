import { describe, expect, it } from "vitest";
import type { SiteIncident } from "@prisma/client";
import { INCIDENT_STATUS } from "@/lib/health";
import {
  MICROCOPY_RECOVERY,
  RECOVERY_PAGE_SIZE,
  nextRecoveryLimit,
  paginateRecoveredIncidents,
  parseRecoveryLimit,
  sortRecoveredIncidents,
} from "@/lib/recovery-history";

function incident(
  partial: Partial<SiteIncident> & {
    id: string;
    status: string;
    recoveredAt: Date | null;
    startedAt: Date;
  },
): SiteIncident {
  return {
    siteId: "site1",
    organizationId: "org1",
    condition: "AVAILABILITY_FAILURE",
    confirmedAt: null,
    uncertaintyNote: null,
    createdAt: new Date(),
    updatedAt: new Date(),
    ...partial,
  };
}

describe("recovery-history", () => {
  it("filtra só RECOVERED com recoveredAt; ordena desc com desempate por id", () => {
    const t1 = new Date("2026-12-06T10:00:00.000Z");
    const t2 = new Date("2026-12-06T12:00:00.000Z");
    const sorted = sortRecoveredIncidents([
      incident({
        id: "b",
        status: INCIDENT_STATUS.RECOVERED,
        recoveredAt: t2,
        startedAt: t1,
      }),
      incident({
        id: "a",
        status: INCIDENT_STATUS.RECOVERED,
        recoveredAt: t2,
        startedAt: t1,
      }),
      incident({
        id: "old",
        status: INCIDENT_STATUS.RECOVERED,
        recoveredAt: t1,
        startedAt: t1,
      }),
      incident({
        id: "open",
        status: INCIDENT_STATUS.OPEN,
        recoveredAt: null,
        startedAt: t2,
      }),
      incident({
        id: "no-time",
        status: INCIDENT_STATUS.RECOVERED,
        recoveredAt: null,
        startedAt: t2,
      }),
    ]);
    expect(sorted.map((i) => i.id)).toEqual(["b", "a", "old"]);
  });

  it("paginação 20 + carregar mais; estado vazio", () => {
    const many = Array.from({ length: 25 }, (_, i) =>
      incident({
        id: `i${String(i).padStart(2, "0")}`,
        status: INCIDENT_STATUS.RECOVERED,
        recoveredAt: new Date(Date.UTC(2026, 11, 6, 12, 0, i)),
        startedAt: new Date(Date.UTC(2026, 11, 6, 10, 0, i)),
      }),
    );
    const sorted = sortRecoveredIncidents(many);
    const page1 = paginateRecoveredIncidents(sorted, RECOVERY_PAGE_SIZE);
    expect(page1.items).toHaveLength(20);
    expect(page1.hasMore).toBe(true);
    expect(page1.total).toBe(25);

    const page2 = paginateRecoveredIncidents(
      sorted,
      nextRecoveryLimit(page1.limit),
    );
    expect(page2.items).toHaveLength(25);
    expect(page2.hasMore).toBe(false);

    const empty = paginateRecoveredIncidents([], RECOVERY_PAGE_SIZE);
    expect(empty.items).toHaveLength(0);
    expect(empty.hasMore).toBe(false);
  });

  it("parseRecoveryLimit e microcopy GO", () => {
    expect(parseRecoveryLimit(undefined)).toBe(20);
    expect(parseRecoveryLimit("5")).toBe(20);
    expect(parseRecoveryLimit("40")).toBe(40);
    expect(parseRecoveryLimit("9999")).toBe(500);
    expect(MICROCOPY_RECOVERY.title).toBe(
      "Histórico de recuperações observadas",
    );
    expect(MICROCOPY_RECOVERY.empty).toBe(
      "Nenhuma recuperação observada para este site.",
    );
    expect(MICROCOPY_RECOVERY.hint).toMatch(/não comprova a resolução/i);
  });
});
