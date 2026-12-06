import { describe, expect, it } from "vitest";
import {
  SCHEDULE_HISTORY_MAX_PER_TASK,
  SCHEDULE_HISTORY_PERIOD_MS,
  SCHEDULE_HISTORY_RESULT,
  SCHEDULE_HISTORY_RETENTION_MS,
  evaluateObservationSignal,
  evaluateScheduleHistoryStatus,
  firstExpectedAt,
  isLateInstant,
} from "@/lib/schedule-task-history";
import { SCHEDULE_STATUS } from "@/lib/local-probe-schedule";

describe("schedule-task-history", () => {
  const enabledAt = new Date("2026-12-06T14:00:00.000Z");
  const taskId = "task-probe-1";

  it("constantes: 5 min, 7 dias, teto 2016", () => {
    expect(SCHEDULE_HISTORY_PERIOD_MS).toBe(300_000);
    expect(SCHEDULE_HISTORY_RETENTION_MS).toBe(7 * 24 * 60 * 60 * 1000);
    expect(SCHEDULE_HISTORY_MAX_PER_TASK).toBe(2016);
  });

  it("primeiro expectedAt = ativação + 5 min", () => {
    expect(firstExpectedAt(enabledAt).toISOString()).toBe(
      "2026-12-06T14:05:00.000Z",
    );
  });

  it("igualdade não é atraso", () => {
    const due = firstExpectedAt(enabledAt);
    expect(isLateInstant(due, due)).toBe(false);
    expect(isLateInstant(new Date(due.getTime() + 1), due)).toBe(true);
  });

  it("NO_HISTORY antes do primeiro prazo sem observação", () => {
    const snap = evaluateScheduleHistoryStatus({
      status: SCHEDULE_STATUS.ENABLED,
      enabledAt,
      lastObservedAt: null,
      nextDueAt: enabledAt,
      now: new Date("2026-12-06T14:04:59.000Z"),
      taskId,
    });
    expect(snap?.result).toBe(SCHEDULE_HISTORY_RESULT.NO_HISTORY);
    expect(snap?.observedAt).toBeNull();
    expect(snap?.reason).toBe("awaiting_first_deadline");
  });

  it("LATE no primeiro prazo vencido sem observação", () => {
    const snap = evaluateScheduleHistoryStatus({
      status: SCHEDULE_STATUS.ENABLED,
      enabledAt,
      lastObservedAt: null,
      nextDueAt: enabledAt,
      now: new Date("2026-12-06T14:05:01.000Z"),
      taskId,
    });
    expect(snap?.result).toBe(SCHEDULE_HISTORY_RESULT.LATE);
    expect(snap?.observedAt).toBeNull();
    expect(snap?.reason).toBe("first_deadline_missed_no_observation");
  });

  it("ON_TIME após execução no prazo sem pendente vencido", () => {
    const observed = new Date("2026-12-06T14:04:00.000Z");
    const nextDue = new Date("2026-12-06T14:09:00.000Z");
    const snap = evaluateScheduleHistoryStatus({
      status: SCHEDULE_STATUS.ENABLED,
      enabledAt,
      lastObservedAt: observed,
      nextDueAt: nextDue,
      now: new Date("2026-12-06T14:08:00.000Z"),
      taskId,
    });
    expect(snap?.result).toBe(SCHEDULE_HISTORY_RESULT.ON_TIME);
  });

  it("LATE quando prazo pendente venceu", () => {
    const observed = new Date("2026-12-06T14:04:00.000Z");
    const nextDue = new Date("2026-12-06T14:09:00.000Z");
    const snap = evaluateScheduleHistoryStatus({
      status: SCHEDULE_STATUS.ENABLED,
      enabledAt,
      lastObservedAt: observed,
      nextDueAt: nextDue,
      now: new Date("2026-12-06T14:09:01.000Z"),
      taskId,
    });
    expect(snap?.result).toBe(SCHEDULE_HISTORY_RESULT.LATE);
    expect(snap?.reason).toBe("pending_deadline_overdue");
  });

  it("sinal de observação: igualdade ON_TIME, depois LATE", () => {
    const expectedAt = firstExpectedAt(enabledAt);
    const onTime = evaluateObservationSignal({
      expectedAt,
      observedAt: expectedAt,
      taskId,
    });
    expect(onTime.result).toBe(SCHEDULE_HISTORY_RESULT.ON_TIME);
    const late = evaluateObservationSignal({
      expectedAt,
      observedAt: new Date(expectedAt.getTime() + 1),
      taskId,
    });
    expect(late.result).toBe(SCHEDULE_HISTORY_RESULT.LATE);
  });

  it("pausado ou sem enabledAt → null (sem status ativo)", () => {
    expect(
      evaluateScheduleHistoryStatus({
        status: SCHEDULE_STATUS.PAUSED,
        enabledAt,
        lastObservedAt: null,
        nextDueAt: null,
        now: enabledAt,
        taskId,
      }),
    ).toBeNull();
    expect(
      evaluateScheduleHistoryStatus({
        status: SCHEDULE_STATUS.ENABLED,
        enabledAt: null,
        lastObservedAt: null,
        nextDueAt: null,
        now: enabledAt,
        taskId,
      }),
    ).toBeNull();
  });
});
