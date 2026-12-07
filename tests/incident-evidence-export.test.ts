import { describe, expect, it } from "vitest";
import type { IncidentEvidence } from "@prisma/client";
import {
  buildIncidentEvidenceCsv,
  csvEscapeCell,
  neutralizeCsvFormula,
  sanitizeExportText,
} from "@/lib/incident-evidence-export";

function evidence(
  partial: Partial<IncidentEvidence> & { id: string },
): IncidentEvidence {
  return {
    organizationId: "org1",
    siteId: "site1",
    incidentId: "inc1",
    evidenceKind: "MANUAL_OBSERVATION",
    isHypothesis: false,
    source: "CLIENT_PROVIDED",
    occurredAt: new Date("2026-12-06T12:00:00.000Z"),
    description: "ok",
    versionRef: null,
    createdByUserId: "u1",
    removedAt: null,
    removedByUserId: null,
    createdAt: new Date("2026-12-06T12:01:00.000Z"),
    updatedAt: new Date("2026-12-06T12:01:00.000Z"),
    ...partial,
  };
}

describe("sanitizeExportText / formulas", () => {
  it("redige URL e segredo", () => {
    expect(sanitizeExportText("https://evil.example/x")).toBe("[REDACTED]");
    expect(sanitizeExportText("api_key=sk_test_abc")).toBe("[REDACTED]");
  });

  it("neutraliza fórmula no início", () => {
    expect(neutralizeCsvFormula("=CMD()")).toBe("'=CMD()");
    expect(neutralizeCsvFormula("+1+1")).toBe("'+1+1");
    expect(neutralizeCsvFormula("normal")).toBe("normal");
  });

  it("escapa aspas e vírgulas", () => {
    expect(csvEscapeCell('a,"b"')).toBe('"a,""b"""');
  });
});

describe("buildIncidentEvidenceCsv", () => {
  it("inclui isHypothesis e só campos permitidos", () => {
    const csv = buildIncidentEvidenceCsv([
      evidence({
        id: "e1",
        isHypothesis: true,
        description: "hipótese assistida",
      }),
      evidence({
        id: "e2",
        description: "=HYPERLINK(\"x\")",
        versionRef: "v1",
      }),
    ]);
    expect(csv.startsWith("id,evidenceKind,isHypothesis,")).toBe(true);
    expect(csv).toContain("e1,MANUAL_OBSERVATION,true,");
    expect(csv).toContain("hipótese assistida");
    expect(csv).toContain("'=HYPERLINK");
    expect(csv).not.toContain("removedAt");
    expect(csv).not.toContain("createdByUserId");
  });

  it("redige descrição com URL legada", () => {
    const csv = buildIncidentEvidenceCsv([
      evidence({ id: "e3", description: "ver http://legado.local" }),
    ]);
    expect(csv).toContain("[REDACTED]");
    expect(csv).not.toContain("legado.local");
  });
});
