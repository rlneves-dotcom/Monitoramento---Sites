import { describe, expect, it } from "vitest";
import {
  TIMELINE_ITEM_TYPE,
  type IncidentTimelineItem,
} from "@/lib/incident-timeline";
import {
  TIMELINE_CSV_HEADER,
  buildIncidentTimelineCsv,
  timelineCsvFilename,
} from "@/lib/incident-timeline-export";

function item(
  partial: Partial<IncidentTimelineItem> & Pick<IncidentTimelineItem, "id" | "type">,
): IncidentTimelineItem {
  return {
    at: new Date("2026-12-06T12:00:00.000Z"),
    origin: "Observação do site",
    summary: "Saudável · UP · LOCAL",
    statusLabel: null,
    ...partial,
  };
}

describe("buildIncidentTimelineCsv", () => {
  it("preserva ordem e colunas; at em ISO UTC", () => {
    const items: IncidentTimelineItem[] = [
      item({
        id: "obs-1",
        type: TIMELINE_ITEM_TYPE.OBSERVATION,
        at: new Date("2026-12-06T12:00:00.000Z"),
      }),
      item({
        id: "ev-1",
        type: TIMELINE_ITEM_TYPE.EVIDENCE,
        at: new Date("2026-12-06T12:00:00.000Z"),
        origin: "Evidência do incidente",
        summary: "Observação manual · CLIENT_PROVIDED",
      }),
      item({
        id: "al-1",
        type: TIMELINE_ITEM_TYPE.ALERT,
        at: new Date("2026-12-06T13:00:00.000Z"),
        origin: "Aviso interno",
        summary: "Queda confirmada · LOCAL",
        statusLabel: "não lido",
      }),
    ];
    const csv = buildIncidentTimelineCsv(items);
    expect(csv.startsWith(`${TIMELINE_CSV_HEADER}\n`)).toBe(true);
    const rows = csv.trimEnd().split("\n");
    expect(rows).toHaveLength(4);
    expect(rows[1]).toContain("OBSERVATION,2026-12-06T12:00:00.000Z,");
    expect(rows[1].endsWith(",obs-1")).toBe(true);
    expect(rows[2]).toContain("EVIDENCE,");
    expect(rows[3]).toContain("ALERT,2026-12-06T13:00:00.000Z,");
    expect(rows[3]).toContain("não lido");
  });

  it("vazio exporta só o cabeçalho", () => {
    const csv = buildIncidentTimelineCsv([]);
    expect(csv).toBe(`${TIMELINE_CSV_HEADER}\n`);
  });

  it("escapa vírgulas/aspas e neutraliza fórmulas", () => {
    const csv = buildIncidentTimelineCsv([
      item({
        id: "x1",
        type: TIMELINE_ITEM_TYPE.OBSERVATION,
        summary: '=CMD(),"x"',
        origin: "origem,com vírgula",
        statusLabel: null,
      }),
    ]);
    expect(csv).toContain("\"'=CMD(),\"\"x\"\"\"");
    expect(csv).toContain('"origem,com vírgula"');
  });

  it("statusLabel nulo vira célula vazia", () => {
    const csv = buildIncidentTimelineCsv([
      item({
        id: "n1",
        type: TIMELINE_ITEM_TYPE.EVIDENCE,
        statusLabel: null,
        summary: "ok",
        origin: "Evidência do incidente",
      }),
    ]);
    const data = csv.trimEnd().split("\n")[1];
    expect(data).toBe(
      "EVIDENCE,2026-12-06T12:00:00.000Z,Evidência do incidente,ok,,n1",
    );
  });
});

describe("timelineCsvFilename", () => {
  it("usa os 8 primeiros caracteres do id", () => {
    expect(timelineCsvFilename("abcdef12zzzz")).toBe("timeline-abcdef12.csv");
  });
});
