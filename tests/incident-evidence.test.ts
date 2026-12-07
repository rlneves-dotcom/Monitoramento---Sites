import { describe, expect, it } from "vitest";
import {
  EVIDENCE_KIND,
  EVIDENCE_MAX_ACTIVE_PER_INCIDENT,
  EVIDENCE_TEXT_MAX,
  INCIDENT_EVIDENCE_RETENTION_POLICY,
  parseEvidenceKind,
  validateEvidenceDescription,
  validateVersionRef,
} from "@/lib/incident-evidence";

describe("incident-evidence", () => {
  it("limites GO: 2000 chars, 20 ativas; retenção segue incidente", () => {
    expect(EVIDENCE_TEXT_MAX).toBe(2000);
    expect(EVIDENCE_MAX_ACTIVE_PER_INCIDENT).toBe(20);
    expect(INCIDENT_EVIDENCE_RETENTION_POLICY).toBe(
      "FOLLOWS_SITE_INCIDENT_LIFETIME",
    );
  });

  it("rejeita URL/segredo sem persistir o valor", () => {
    expect(() =>
      validateEvidenceDescription("ver https://logs.example/x"),
    ).toThrow("DESCRIPTION_FORBIDDEN");
    expect(() => validateVersionRef("Bearer tokensecretvalue1234567890")).toThrow(
      "VERSION_REF_FORBIDDEN",
    );
  });

  it("aceita texto local seguro", () => {
    expect(validateEvidenceDescription("  timeout no checkout  ")).toBe(
      "timeout no checkout",
    );
    expect(validateVersionRef("release-1.2.3")).toBe("release-1.2.3");
  });

  it("tipos iniciais MANUAL_OBSERVATION e VERSION_REF", () => {
    expect(parseEvidenceKind("MANUAL_OBSERVATION")).toBe(
      EVIDENCE_KIND.MANUAL_OBSERVATION,
    );
    expect(parseEvidenceKind("VERSION_REF")).toBe(EVIDENCE_KIND.VERSION_REF);
    expect(() => parseEvidenceKind("ROOT_CAUSE")).toThrow(
      "EVIDENCE_KIND_INVALID",
    );
  });
});
