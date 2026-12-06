import { describe, expect, it } from "vitest";
import type {
  IncidentEvidence,
  SiteIncident,
  SiteObservation,
} from "@prisma/client";
import {
  buildAcceptedHypothesisDescription,
  canAcceptHypothesis,
  computeAssistedHypotheses,
  HYPOTHESIS_TEMPLATE,
  parseAcceptedHypothesisKey,
} from "@/lib/diagnostic-hypotheses";
import { buildIncidentDiagnosticView } from "@/lib/diagnostic-panel";
import { EVIDENCE_KIND } from "@/lib/incident-evidence";
import { CLASSIFICATION } from "@/lib/health";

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

function obs(
  partial: Partial<SiteObservation> & { id: string; observedAt: Date },
): SiteObservation {
  return {
    siteId: "site1",
    organizationId: "org1",
    availabilityResult: "DOWN",
    durationMs: null,
    source: "SYNTHETIC",
    classification: CLASSIFICATION.CONFIRMED_FAILURE,
    note: null,
    inMaintenance: false,
    createdAt: new Date(),
    ...partial,
  };
}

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
    isHypothesis: true,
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

function viewFor(observations: SiteObservation[], evidences: IncidentEvidence[] = []) {
  return buildIncidentDiagnosticView(incident, observations, evidences, []);
}

describe("computeAssistedHypotheses", () => {
  it("marca insuficientes sem sinais", () => {
    const assisted = computeAssistedHypotheses(viewFor([]));
    expect(assisted.confidenceAvailable).toBe(true);
    expect(assisted.suggestions).toHaveLength(3);
    for (const s of assisted.suggestions) {
      expect(s.status).toBe("INSUFFICIENT");
      expect(canAcceptHypothesis(s, assisted.confidenceAvailable)).toBe(false);
    }
  });

  it("detecta falha recorrente com mesma assinatura", () => {
    const observations = [
      obs({
        id: "o1",
        observedAt: new Date("2026-12-06T10:00:00.000Z"),
      }),
      obs({
        id: "o2",
        observedAt: new Date("2026-12-06T11:00:00.000Z"),
      }),
    ];
    const assisted = computeAssistedHypotheses(viewFor(observations));
    const recurring = assisted.suggestions.find(
      (s) => s.templateId === HYPOTHESIS_TEMPLATE.RECURRING_FAILURE,
    )!;
    expect(recurring.status).toBe("AVAILABLE");
    expect(recurring.evidenceRefs).toEqual(["o1", "o2"]);
    expect(canAcceptHypothesis(recurring, true)).toBe(true);
  });

  it("detecta divergência entre LOCAL e SYNTHETIC", () => {
    const observations = [
      obs({
        id: "o1",
        source: "SYNTHETIC",
        availabilityResult: "DOWN",
        classification: CLASSIFICATION.CONFIRMED_FAILURE,
        observedAt: new Date("2026-12-06T10:30:00.000Z"),
      }),
      obs({
        id: "o2",
        source: "LOCAL",
        availabilityResult: "UP",
        classification: CLASSIFICATION.HEALTHY,
        observedAt: new Date("2026-12-06T10:35:00.000Z"),
      }),
    ];
    const assisted = computeAssistedHypotheses(viewFor(observations));
    const div = assisted.suggestions.find(
      (s) => s.templateId === HYPOTHESIS_TEMPLATE.SOURCE_DIVERGENCE,
    )!;
    expect(div.status).toBe("AVAILABLE");
    expect(div.evidenceRefs).toHaveLength(2);
  });

  it("detecta recuperação após falha", () => {
    const observations = [
      obs({
        id: "o1",
        availabilityResult: "DOWN",
        classification: CLASSIFICATION.CONFIRMED_FAILURE,
        observedAt: new Date("2026-12-06T10:00:00.000Z"),
      }),
      obs({
        id: "o2",
        availabilityResult: "UP",
        classification: CLASSIFICATION.RECOVERED,
        observedAt: new Date("2026-12-06T11:00:00.000Z"),
      }),
    ];
    const assisted = computeAssistedHypotheses(viewFor(observations));
    const recovery = assisted.suggestions.find(
      (s) => s.templateId === HYPOTHESIS_TEMPLATE.RECOVERY_AFTER_FAILURE,
    )!;
    expect(recovery.status).toBe("AVAILABLE");
    expect(recovery.evidenceRefs).toEqual(["o1", "o2"]);
  });

  it("bloqueia aceite quando confiança indisponível", () => {
    const view = buildIncidentDiagnosticView(
      incident,
      [
        obs({
          id: "o1",
          observedAt: new Date("2026-12-06T10:00:00.000Z"),
        }),
      ],
      [],
      [],
    );
    // Simula incidente sem horário (status NO_INCIDENT_TIME).
    view.observations = {
      status: "NO_INCIDENT_TIME",
      items: [],
      totalMatching: 0,
      truncated: false,
    };
    view.gaps = ["Janela de observações não pode ser determinada (incidente sem horário)."];
    const assisted = computeAssistedHypotheses(view);
    expect(assisted.confidenceAvailable).toBe(false);
    expect(assisted.confidenceLevel).toBeNull();
    for (const s of assisted.suggestions) {
      expect(canAcceptHypothesis(s, assisted.confidenceAvailable)).toBe(false);
    }
  });

  it("marca alreadyAccepted e impede reaceite", () => {
    const observations = [
      obs({
        id: "o1",
        observedAt: new Date("2026-12-06T10:00:00.000Z"),
      }),
      obs({
        id: "o2",
        observedAt: new Date("2026-12-06T11:00:00.000Z"),
      }),
    ];
    const draft = computeAssistedHypotheses(viewFor(observations));
    const recurring = draft.suggestions.find(
      (s) => s.templateId === HYPOTHESIS_TEMPLATE.RECURRING_FAILURE,
    )!;
    const description = buildAcceptedHypothesisDescription(
      recurring.templateId,
      recurring.acceptKey,
      recurring.supportSignals,
    );
    const assisted = computeAssistedHypotheses(
      viewFor(observations, [
        evidence({
          id: "e1",
          incidentId: "inc1",
          occurredAt: incidentAt,
          description,
          isHypothesis: true,
        }),
      ]),
    );
    const again = assisted.suggestions.find(
      (s) => s.templateId === HYPOTHESIS_TEMPLATE.RECURRING_FAILURE,
    )!;
    expect(again.alreadyAccepted).toBe(true);
    expect(canAcceptHypothesis(again, true)).toBe(false);
  });

  it("parseia marcador de hipótese aceita", () => {
    const desc = buildAcceptedHypothesisDescription(
      HYPOTHESIS_TEMPLATE.SOURCE_DIVERGENCE,
      "SOURCE_DIVERGENCE|AVAILABILITY|a+b|x,y",
      ["sig"],
    );
    const parsed = parseAcceptedHypothesisKey(desc);
    expect(parsed?.templateId).toBe(HYPOTHESIS_TEMPLATE.SOURCE_DIVERGENCE);
    expect(parsed?.acceptKey).toBe(
      "SOURCE_DIVERGENCE|AVAILABILITY|a+b|x,y",
    );
  });
});
