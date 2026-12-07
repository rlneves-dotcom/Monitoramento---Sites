import { describe, expect, it } from "vitest";
import {
  isInstantInMaintenanceWindow,
  maintenanceLifecycle,
  sanitizeMaintenanceReason,
  validateMaintenanceBounds,
} from "@/lib/maintenance";
import {
  aggregateObservationsForSource,
} from "@/lib/availability-metrics";
import {
  AVAILABILITY,
  CLASSIFICATION,
  OBS_SOURCE,
} from "@/lib/health";
import type { SiteObservation } from "@prisma/client";

describe("maintenance window helpers", () => {
  const start = new Date("2026-12-06T12:00:00.000Z");
  const end = new Date("2026-12-06T14:00:00.000Z");
  const win = { startsAt: start, endsAt: end, canceledAt: null as Date | null };

  it("usa intervalo [start, end)", () => {
    expect(isInstantInMaintenanceWindow(start, win)).toBe(true);
    expect(
      isInstantInMaintenanceWindow(new Date("2026-12-06T13:59:59.999Z"), win),
    ).toBe(true);
    expect(isInstantInMaintenanceWindow(end, win)).toBe(false);
    expect(
      isInstantInMaintenanceWindow(new Date("2026-12-06T11:59:59.999Z"), win),
    ).toBe(false);
  });

  it("lifecycle future/active/ended/canceled", () => {
    expect(maintenanceLifecycle(win, new Date("2026-12-06T11:00:00.000Z"))).toBe(
      "FUTURE",
    );
    expect(maintenanceLifecycle(win, new Date("2026-12-06T13:00:00.000Z"))).toBe(
      "ACTIVE",
    );
    expect(maintenanceLifecycle(win, end)).toBe("ENDED");
    expect(
      maintenanceLifecycle(
        { ...win, canceledAt: new Date("2026-12-06T12:30:00.000Z") },
        new Date("2026-12-06T13:00:00.000Z"),
      ),
    ).toBe("CANCELED");
  });

  it("valida bounds e motivo", () => {
    expect(validateMaintenanceBounds(start, end)).toBeNull();
    expect(validateMaintenanceBounds(end, start)).toBeTruthy();
    expect(sanitizeMaintenanceReason("  ok  ")).toBe("ok");
    expect(sanitizeMaintenanceReason("")).toBeNull();
  });
});

describe("métricas excluem manutenção do denominador de produto", () => {
  it("availabilityRatio ignora conclusivas inMaintenance", () => {
    const rows = [
      {
        id: "1",
        siteId: "s",
        organizationId: "o",
        observedAt: new Date("2026-12-06T10:00:00.000Z"),
        availabilityResult: AVAILABILITY.UP,
        durationMs: 100,
        source: OBS_SOURCE.SYNTHETIC,
        classification: CLASSIFICATION.HEALTHY,
        note: null,
        inMaintenance: false,
        createdAt: new Date(),
      },
      {
        id: "2",
        siteId: "s",
        organizationId: "o",
        observedAt: new Date("2026-12-06T11:00:00.000Z"),
        availabilityResult: AVAILABILITY.DOWN,
        durationMs: 200,
        source: OBS_SOURCE.SYNTHETIC,
        classification: CLASSIFICATION.CONFIRMED_FAILURE,
        note: null,
        inMaintenance: true,
        createdAt: new Date(),
      },
    ] as SiteObservation[];

    const m = aggregateObservationsForSource(
      rows,
      OBS_SOURCE.SYNTHETIC,
      new Date("2026-12-06T00:00:00.000Z"),
      new Date("2026-12-07T00:00:00.000Z"),
    );
    expect(m.conclusiveCount).toBe(2);
    expect(m.maintenanceConclusiveCount).toBe(1);
    expect(m.availabilityRatio).toBe(1);
    expect(m.availabilityRatioRaw).toBe(0.5);
  });
});
