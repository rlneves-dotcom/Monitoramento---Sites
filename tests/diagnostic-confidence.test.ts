import { describe, expect, it } from "vitest";
import type {
  IncidentEvidence,
  SiteIncident,
  SiteObservation,
  SiteVersionDeployContext,
} from "@prisma/client";
import {
  CONFIDENCE_LEVEL,
  MICROCOPY_CONFIDENCE,
  computeDiagnosticConfidence,
} from "@/lib/diagnostic-confidence";
import { buildIncidentDiagnosticView } from "@/lib/diagnostic-panel";
import { EVIDENCE_KIND } from "@/lib/incident-evidence";
import { CLASSIFICATION } from "@/lib/health";

function evidence(
  partial: Partial<IncidentEvidence> & {
    id: string;
    incidentId: string;
    occurredAt: Date;
  },
): IncidentEvidence {
  return {
    organizationId: "org1",
    siteId: "site1",
    evidenceKind: EVIDENCE_KIND.MANUAL_OBSERVATION,
    isHypothesis: false,
    source: "CLIENT_PROVIDED",
    description: "ok",
    versionRef: null,
    createdByUserId: "u1",
    removedAt: null,
    removedByUserId: null,
    createdAt: new Date(),
    updatedAt: new Date(),
    ...partial,
  };
}

function obs(
  partial: Partial<SiteObservation> & { id: string; observedAt: Date },
): SiteObservation {
  return {
    siteId: "site1",
    organizationId: "org1",
    availabilityResult: "DOWN",
    durationMs: null,
    source: "LOCAL",
    classification: CLASSIFICATION.CONFIRMED_FAILURE,
    note: null,
    inMaintenance: false,
    createdAt: new Date(),
    ...partial,
  };
}

const incidentAt = new Date("2026-12-06T12:00:00.000Z");

const incident: SiteIncident = {
  id: "inc1",
  siteId: "site1",
  organizationId: "org1",
  condition: "AVAILABILITY_FAILURE",
  status: "CONFIRMED",
  startedAt: incidentAt,
  confirmedAt: incidentAt,
  recoveredAt: null,
  uncertaintyNote: null,
  createdAt: new Date(),
  updatedAt: new Date(),
};

function viewFor(
  evidences: IncidentEvidence[],
  observations: SiteObservation[] = [],
  deploys: SiteVersionDeployContext[] = [],
) {
  return buildIncidentDiagnosticView(
    incident,
    observations,
    evidences,
    deploys,
  );
}

describe("computeDiagnosticConfidence", () => {
  it("INSUFICIENTE sem evidência utilizável (hipótese isolada não eleva)", () => {
    const view = viewFor([
      evidence({
        id: "h1",
        incidentId: "inc1",
        occurredAt: incidentAt,
        isHypothesis: true,
        description: "talvez DNS",
      }),
    ]);
    const r = computeDiagnosticConfidence(view);
    expect(r.level).toBe(CONFIDENCE_LEVEL.INSUFICIENTE);
    expect(r.hypothesisCount).toBe(1);
    expect(r.directCount).toBe(0);
    expect(r.gaps.some((g) => /hipóteses/i.test(g))).toBe(true);
  });

  it("BAIXA com só referência de versão (apoio indireto)", () => {
    const view = viewFor([
      evidence({
        id: "vr1",
        incidentId: "inc1",
        occurredAt: incidentAt,
        evidenceKind: EVIDENCE_KIND.VERSION_REF,
        versionRef: "rel-1",
        description: "ref",
      }),
    ]);
    const r = computeDiagnosticConfidence(view);
    expect(r.level).toBe(CONFIDENCE_LEVEL.BAIXA);
    expect(r.indirectCount).toBe(1);
    expect(r.directCount).toBe(0);
  });

  it("BAIXA com evidência incompleta ainda utilizável", () => {
    const view = viewFor([
      evidence({
        id: "e1",
        incidentId: "inc1",
        occurredAt: incidentAt,
        source: "",
        description: "relato incompleto",
      }),
    ]);
    const r = computeDiagnosticConfidence(view);
    expect(r.level).toBe(CONFIDENCE_LEVEL.BAIXA);
    expect(r.directCount).toBe(1);
  });

  it("MODERADA com uma evidência direta completa sem contradição", () => {
    const view = viewFor([
      evidence({
        id: "e1",
        incidentId: "inc1",
        occurredAt: incidentAt,
        description: "tela branca no checkout",
      }),
    ]);
    const r = computeDiagnosticConfidence(view);
    expect(r.level).toBe(CONFIDENCE_LEVEL.MODERADA);
    expect(r.directCount).toBe(1);
    expect(r.contradictions).toEqual([MICROCOPY_CONFIDENCE.noContradictions]);
  });

  it("ALTA com duas evidências diretas independentes; duplicata conta uma vez", () => {
    const sameAt = new Date("2026-12-06T11:30:00.000Z");
    const view = viewFor([
      evidence({
        id: "e1",
        incidentId: "inc1",
        occurredAt: sameAt,
        description: "mesmo relato",
      }),
      evidence({
        id: "e1dup",
        incidentId: "inc1",
        occurredAt: sameAt,
        description: "mesmo relato",
      }),
      evidence({
        id: "e2",
        incidentId: "inc1",
        occurredAt: new Date("2026-12-06T11:45:00.000Z"),
        description: "outro relato convergente",
      }),
    ]);
    const r = computeDiagnosticConfidence(view);
    expect(r.directCount).toBe(2);
    expect(r.level).toBe(CONFIDENCE_LEVEL.ALTA);
  });

  it("contradição relevante (versões distintas) limita a BAIXA", () => {
    const view = viewFor([
      evidence({
        id: "e1",
        incidentId: "inc1",
        occurredAt: incidentAt,
        description: "falha confirmada",
      }),
      evidence({
        id: "vr1",
        incidentId: "inc1",
        occurredAt: incidentAt,
        evidenceKind: EVIDENCE_KIND.VERSION_REF,
        versionRef: "v1",
        description: "ref a",
      }),
      evidence({
        id: "vr2",
        incidentId: "inc1",
        occurredAt: incidentAt,
        evidenceKind: EVIDENCE_KIND.VERSION_REF,
        versionRef: "v2",
        description: "ref b",
      }),
    ]);
    const r = computeDiagnosticConfidence(view);
    expect(r.level).toBe(CONFIDENCE_LEVEL.BAIXA);
    expect(r.contradictions.some((c) => /versão/i.test(c))).toBe(true);
  });

  it("contradição em observações (falha + saudável) limita a BAIXA", () => {
    const view = viewFor(
      [
        evidence({
          id: "e1",
          incidentId: "inc1",
          occurredAt: incidentAt,
          description: "relato",
        }),
        evidence({
          id: "e2",
          incidentId: "inc1",
          occurredAt: new Date("2026-12-06T11:50:00.000Z"),
          description: "outro",
        }),
      ],
      [
        obs({
          id: "o1",
          observedAt: new Date("2026-12-06T11:00:00.000Z"),
          classification: CLASSIFICATION.CONFIRMED_FAILURE,
        }),
        obs({
          id: "o2",
          observedAt: new Date("2026-12-06T11:30:00.000Z"),
          classification: CLASSIFICATION.HEALTHY,
          availabilityResult: "UP",
        }),
      ],
    );
    const r = computeDiagnosticConfidence(view);
    expect(r.level).toBe(CONFIDENCE_LEVEL.BAIXA);
    expect(r.contradictions.some((c) => /Observações/i.test(c))).toBe(true);
  });

  it("isolamento: evidências de outro incidente/org não entram no cálculo", () => {
    const view = viewFor([
      evidence({
        id: "foreign",
        incidentId: "inc-other",
        organizationId: "org2",
        siteId: "site2",
        occurredAt: incidentAt,
        description: "outro escopo",
      }),
      evidence({
        id: "vr-foreign",
        incidentId: "inc-other",
        organizationId: "org2",
        siteId: "site2",
        occurredAt: incidentAt,
        evidenceKind: EVIDENCE_KIND.VERSION_REF,
        versionRef: "x",
        description: "ref outra",
      }),
    ]);
    const r = computeDiagnosticConfidence(view);
    expect(r.level).toBe(CONFIDENCE_LEVEL.INSUFICIENTE);
    expect(r.directCount).toBe(0);
    expect(r.indirectCount).toBe(0);
  });

  it("microcopy fixa: confiança ≠ causa raiz; sem AppLogImport na API", () => {
    expect(MICROCOPY_CONFIDENCE.hint).toMatch(/validação humana/i);
    expect(MICROCOPY_CONFIDENCE.hint).toMatch(/sustentam o diagnóstico/i);
    const src = computeDiagnosticConfidence.toString();
    expect(src).not.toMatch(/AppLogImport/i);
  });
});
