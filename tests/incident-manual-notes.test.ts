import { describe, expect, it } from "vitest";
import {
  INCIDENT_NOTE_MAX,
  INCIDENT_NOTE_PAGE_SIZE,
  normalizeIncidentNoteBody,
} from "@/lib/incident-manual-notes";

describe("normalizeIncidentNoteBody", () => {
  it("exige texto não vazio após trim", () => {
    expect(() => normalizeIncidentNoteBody("")).toThrow("NOTE_EMPTY");
    expect(() => normalizeIncidentNoteBody("   ")).toThrow("NOTE_EMPTY");
    expect(normalizeIncidentNoteBody("  ok  ")).toBe("ok");
  });

  it("rejeita acima de 500 caracteres", () => {
    expect(() =>
      normalizeIncidentNoteBody("x".repeat(INCIDENT_NOTE_MAX + 1)),
    ).toThrow("NOTE_TOO_LONG");
    expect(normalizeIncidentNoteBody("x".repeat(INCIDENT_NOTE_MAX)).length).toBe(
      INCIDENT_NOTE_MAX,
    );
  });

  it("página padrão é 50", () => {
    expect(INCIDENT_NOTE_PAGE_SIZE).toBe(50);
  });
});
