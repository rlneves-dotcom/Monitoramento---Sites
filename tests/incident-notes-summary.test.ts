import { describe, expect, it } from "vitest";
import {
  NOTES_PREVIEW_MAX,
  formatOpenIncidentNotesCount,
  truncateNotePreview,
} from "@/lib/incident-manual-notes";

describe("truncateNotePreview", () => {
  it("não corta quando cabe no limite", () => {
    expect(truncateNotePreview("curto")).toBe("curto");
    expect(truncateNotePreview("x".repeat(NOTES_PREVIEW_MAX)).length).toBe(
      NOTES_PREVIEW_MAX,
    );
  });

  it("inclui reticências no total de 80", () => {
    const raw = "a".repeat(100);
    const out = truncateNotePreview(raw);
    expect(out.length).toBe(NOTES_PREVIEW_MAX);
    expect(out.endsWith("…")).toBe(true);
    expect(out.slice(0, -1)).toBe("a".repeat(NOTES_PREVIEW_MAX - 1));
  });
});

describe("formatOpenIncidentNotesCount", () => {
  it("zero confirmado e pluralização", () => {
    expect(formatOpenIncidentNotesCount(0)).toBe("0 anotações");
    expect(formatOpenIncidentNotesCount(1)).toBe("1 anotação");
    expect(formatOpenIncidentNotesCount(3)).toBe("3 anotações");
  });
});
