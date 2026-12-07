import { describe, expect, it } from "vitest";
import {
  MICROCOPY_TIMELINE,
  TIMELINE_FILTER,
  TIMELINE_ITEM_TYPE,
  buildIncidentTimelineItems,
  compareTimelineItems,
  filterTimelineItems,
  incidentTimelineWindow,
  observationInIncidentWindow,
  type IncidentTimelineItem,
} from "@/lib/incident-timeline";

describe("incident timeline window", () => {
  const start = new Date("2026-12-06T12:00:00.000Z");
  const recovered = new Date("2026-12-06T14:00:00.000Z");
  const now = new Date("2026-12-06T15:00:00.000Z");

  it("usa recoveredAt como fim quando recuperado", () => {
    const w = incidentTimelineWindow(
      { startedAt: start, recoveredAt: recovered },
      now,
    );
    expect(w).toEqual({ start, end: recovered });
  });

  it("usa now como fim quando aberto", () => {
    const w = incidentTimelineWindow(
      { startedAt: start, recoveredAt: null },
      now,
    );
    expect(w).toEqual({ start, end: now });
  });

  it("sem startedAt retorna null", () => {
    expect(
      incidentTimelineWindow({ startedAt: null, recoveredAt: null }, now),
    ).toBeNull();
  });

  it("intervalo inclusivo nos extremos", () => {
    const w = { start, end: recovered };
    expect(observationInIncidentWindow(start, w)).toBe(true);
    expect(observationInIncidentWindow(recovered, w)).toBe(true);
    expect(
      observationInIncidentWindow(new Date("2026-12-06T11:59:59.999Z"), w),
    ).toBe(false);
    expect(
      observationInIncidentWindow(new Date("2026-12-06T14:00:00.001Z"), w),
    ).toBe(false);
  });
});

describe("incident timeline merge", () => {
  const t0 = new Date("2026-12-06T12:00:00.000Z");
  const t1 = new Date("2026-12-06T12:00:00.000Z"); // empate com t0
  const t2 = new Date("2026-12-06T13:00:00.000Z");

  it("ordena por at ASC, depois tipo OBS→EVIDENCE→ALERT, depois id", () => {
    const items = buildIncidentTimelineItems({
      observations: [
        {
          id: "obs-b",
          observedAt: t0,
          classification: "CONFIRMED_FAILURE",
          availabilityResult: "DOWN",
          source: "SYNTHETIC",
        },
        {
          id: "obs-a",
          observedAt: t0,
          classification: "HEALTHY",
          availabilityResult: "UP",
          source: "LOCAL",
        },
      ],
      evidences: [
        {
          id: "ev-1",
          occurredAt: t0,
          evidenceKind: "MANUAL_OBSERVATION",
          isHypothesis: false,
          source: "CLIENT_PROVIDED",
          removedAt: null,
        },
      ],
      alerts: [
        {
          id: "al-1",
          createdAt: t0,
          kind: "INCIDENT_CONFIRMED",
          source: "SYNTHETIC",
          readAt: null,
        },
        {
          id: "al-2",
          createdAt: t2,
          kind: "INCIDENT_RECOVERED",
          source: "SYNTHETIC",
          readAt: t2,
        },
      ],
    });

    expect(items.map((i) => `${i.type}:${i.id}`)).toEqual([
      "OBSERVATION:obs-a",
      "OBSERVATION:obs-b",
      "EVIDENCE:ev-1",
      "ALERT:al-1",
      "ALERT:al-2",
    ]);
  });

  it("exclui evidências com removedAt", () => {
    const items = buildIncidentTimelineItems({
      observations: [],
      evidences: [
        {
          id: "gone",
          occurredAt: t1,
          evidenceKind: "MANUAL_OBSERVATION",
          isHypothesis: false,
          source: "CLIENT_PROVIDED",
          removedAt: t2,
        },
        {
          id: "keep",
          occurredAt: t1,
          evidenceKind: "MANUAL_OBSERVATION",
          isHypothesis: false,
          source: "CLIENT_PROVIDED",
          removedAt: null,
        },
      ],
      alerts: [],
    });
    expect(items).toHaveLength(1);
    expect(items[0]!.id).toBe("keep");
  });

  it("desempate estável e empty state microcopy", () => {
    const a = {
      id: "a",
      type: TIMELINE_ITEM_TYPE.ALERT,
      at: t0,
      origin: "x",
      summary: "s",
      statusLabel: "não lido",
    };
    const b = {
      id: "b",
      type: TIMELINE_ITEM_TYPE.ALERT,
      at: t0,
      origin: "x",
      summary: "s",
      statusLabel: "lido",
    };
    expect(compareTimelineItems(a, b)).toBeLessThan(0);
    expect(compareTimelineItems(b, a)).toBeGreaterThan(0);
    expect(MICROCOPY_TIMELINE.empty).toMatch(/Nenhum registro/i);
    expect(MICROCOPY_TIMELINE.originObservation).toMatch(/Observação do site/i);
  });
});

describe("filterTimelineItems", () => {
  const base: IncidentTimelineItem[] = [
    {
      id: "o1",
      type: TIMELINE_ITEM_TYPE.OBSERVATION,
      at: new Date("2026-12-06T12:00:00.000Z"),
      origin: "Observação do site",
      summary: "obs",
      statusLabel: null,
    },
    {
      id: "e1",
      type: TIMELINE_ITEM_TYPE.EVIDENCE,
      at: new Date("2026-12-06T12:30:00.000Z"),
      origin: "Evidência do incidente",
      summary: "ev",
      statusLabel: null,
    },
    {
      id: "a1",
      type: TIMELINE_ITEM_TYPE.ALERT,
      at: new Date("2026-12-06T13:00:00.000Z"),
      origin: "Aviso interno",
      summary: "al",
      statusLabel: "lido",
    },
  ];

  it("ALL preserva lista completa e ordem", () => {
    expect(filterTimelineItems(base, TIMELINE_FILTER.ALL)).toEqual(base);
  });

  it("filtra por tipo preservando ordem relativa", () => {
    expect(filterTimelineItems(base, TIMELINE_FILTER.EVIDENCE)).toEqual([
      base[1],
    ]);
    expect(
      filterTimelineItems(base, TIMELINE_FILTER.OBSERVATION).map((i) => i.id),
    ).toEqual(["o1"]);
    expect(
      filterTimelineItems(base, TIMELINE_FILTER.ALERT).map((i) => i.id),
    ).toEqual(["a1"]);
  });

  it("tipo sem itens retorna vazio", () => {
    expect(
      filterTimelineItems([base[0]], TIMELINE_FILTER.ALERT),
    ).toEqual([]);
  });
});
