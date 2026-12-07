import { describe, expect, it } from "vitest";
import {
  LOCAL_PROBE_CADENCE_MS,
  SCHEDULE_STATUS,
  computeNextDueAt,
  isScheduleDue,
  isWithinCadenceWindow,
} from "@/lib/local-probe-schedule";

describe("local-probe-schedule cadence", () => {
  const now = new Date("2026-12-06T14:00:00.000Z");

  it("cadência padrão é 5 minutos", () => {
    expect(LOCAL_PROBE_CADENCE_MS).toBe(5 * 60 * 1000);
  });

  it("computeNextDueAt avança 5 min", () => {
    expect(computeNextDueAt(now).toISOString()).toBe(
      "2026-12-06T14:05:00.000Z",
    );
  });

  it("isWithinCadenceWindow bloqueia duplicata", () => {
    const last = new Date(now.getTime() - 60_000);
    expect(isWithinCadenceWindow(last, now)).toBe(true);
    const older = new Date(now.getTime() - LOCAL_PROBE_CADENCE_MS);
    expect(isWithinCadenceWindow(older, now)).toBe(false);
    expect(isWithinCadenceWindow(null, now)).toBe(false);
  });

  it("isScheduleDue respeita PAUSED e nextDueAt", () => {
    expect(
      isScheduleDue(
        {
          status: SCHEDULE_STATUS.PAUSED,
          lastObservedAt: null,
          nextDueAt: now,
        },
        now,
      ),
    ).toBe(false);

    expect(
      isScheduleDue(
        {
          status: SCHEDULE_STATUS.ENABLED,
          lastObservedAt: null,
          nextDueAt: new Date(now.getTime() + 60_000),
        },
        now,
      ),
    ).toBe(false);

    expect(
      isScheduleDue(
        {
          status: SCHEDULE_STATUS.ENABLED,
          lastObservedAt: null,
          nextDueAt: now,
        },
        now,
      ),
    ).toBe(true);

    expect(
      isScheduleDue(
        {
          status: SCHEDULE_STATUS.ENABLED,
          lastObservedAt: new Date(now.getTime() - 30_000),
          nextDueAt: now,
        },
        now,
      ),
    ).toBe(false);
  });

  it("relógio controlado: após 5 min volta a dever", () => {
    const last = new Date("2026-12-06T13:55:00.000Z");
    expect(
      isScheduleDue(
        {
          status: SCHEDULE_STATUS.ENABLED,
          lastObservedAt: last,
          nextDueAt: computeNextDueAt(last),
        },
        now,
      ),
    ).toBe(true);
  });
});
