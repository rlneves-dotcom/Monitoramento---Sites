import { describe, expect, it } from "vitest";
import type {
  IncidentEvidence,
  SiteIncident,
  SiteObservation,
  SiteVersionDeployContext,
} from "@prisma/client";
import {
  DIAG_OBS_LIMIT,
  DIAG_OBS_WINDOW_MS,
  MICROCOPY_DIAG,
  buildIncidentDiagnosticView,
  selectEvidenceForIncident,
  selectObservationsForIncidentWindow,
  selectVersionDeployForIncident,
} from "@/lib/diagnostic-panel";
import { EVIDENCE_KIND } from "@/lib/incident-evidence";
import { VERSION_DEPLOY_SOURCE_MANUAL } from "@/lib/version-deploy-context";

function obs(
  partial: Partial<SiteObservation> & { id: string; observedAt: Date },
): SiteObservation {
  return {
    siteId: "site1",
    organizationId: "org1",
    availabilityResult: "DOWN",
    durationMs: null,
    source: "LOCAL",
    classification: "CONFIRMED_FAILURE",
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

function deploy(
  partial: Partial<SiteVersionDeployContext> & {
    id: string;
    deployedAt: Date;
  },
): SiteVersionDeployContext {
  return {
    organizationId: "org1",
    siteId: "site1",
    versionLabel: "v1",
    notes: null,
    source: VERSION_DEPLOY_SOURCE_MANUAL,
    deployedAtTimezone: "UTC",
    createdByUserId: "u1",
    removedAt: null,
    removedByUserId: null,
    contentPurgedAt: null,
    createdAt: new Date(),
    updatedAt: new Date(),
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

describe("diagnostic-panel", () => {
  it("limites GO: 20 itens e janela 24h", () => {
    expect(DIAG_OBS_LIMIT).toBe(20);
    expect(DIAG_OBS_WINDOW_MS).toBe(24 * 60 * 60 * 1000);
  });

  it("observa só 24h antes do startedAt inclusive; sem horário = lacuna", () => {
    const inside = obs({
      id: "o1",
      observedAt: new Date("2026-12-06T11:00:00.000Z"),
    });
    const edge = obs({
      id: "o2",
      observedAt: new Date("2026-12-05T12:00:00.000Z"),
    });
    const outside = obs({
      id: "o3",
      observedAt: new Date("2026-12-05T11:59:00.000Z"),
    });
    const after = obs({
      id: "o4",
      observedAt: new Date("2026-12-06T12:01:00.000Z"),
    });
    const slice = selectObservationsForIncidentWindow(incident, [
      outside,
      after,
      inside,
      edge,
    ]);
    expect(slice.status).toBe("OK");
    expect(slice.items.map((i) => i.id)).toEqual(["o1", "o2"]);

    expect(
      selectObservationsForIncidentWindow(
        { startedAt: null },
        [inside],
      ).status,
    ).toBe("NO_INCIDENT_TIME");
  });

  it("evidências por incidente; hipóteses separadas; truncamento 20", () => {
    const items = Array.from({ length: 22 }, (_, i) =>
      evidence({
        id: `e${i}`,
        incidentId: "inc1",
        occurredAt: new Date(incidentAt.getTime() - i * 1000),
        isHypothesis: i % 2 === 0,
      }),
    );
    const other = evidence({
      id: "other",
      incidentId: "inc2",
      occurredAt: incidentAt,
    });
    const slice = selectEvidenceForIncident("inc1", [...items, other]);
    expect(slice.evidences).toHaveLength(11);
    expect(slice.hypotheses).toHaveLength(11);
    // 11 of each from 22 alternating — under limit; force truncation
    const many = Array.from({ length: 25 }, (_, i) =>
      evidence({
        id: `m${i}`,
        incidentId: "inc1",
        occurredAt: new Date(incidentAt.getTime() - i * 1000),
        isHypothesis: false,
      }),
    );
    const trunc = selectEvidenceForIncident("inc1", many);
    expect(trunc.evidences).toHaveLength(20);
    expect(trunc.evidenceTruncated).toBe(true);
    expect(trunc.totalEvidences).toBe(25);
  });

  it("versão/deploy: lacunas e rótulo antes/depois sem causalidade", () => {
    const vd = selectVersionDeployForIncident(
      incident,
      [
        evidence({
          id: "vr",
          incidentId: "inc1",
          occurredAt: incidentAt,
          evidenceKind: EVIDENCE_KIND.VERSION_REF,
          versionRef: "rel-1",
          description: "ref",
        }),
      ],
      [
        deploy({
          id: "d1",
          versionLabel: "old",
          deployedAt: new Date("2026-12-06T10:00:00.000Z"),
        }),
      ],
    );
    expect(vd.missingVersion).toBe(false);
    expect(vd.missingDeploy).toBe(false);
    expect(vd.deploys[0].label).toBe(MICROCOPY_DIAG.deployBefore);

    const empty = selectVersionDeployForIncident(incident, [], []);
    expect(empty.missingVersion).toBe(true);
    expect(empty.missingDeploy).toBe(true);
  });

  it("visão agrega lacunas e microcopy sem causa raiz", () => {
    const view = buildIncidentDiagnosticView(incident, [], [], []);
    expect(view.gaps).toContain(MICROCOPY_DIAG.emptyObs);
    expect(view.gaps).toContain(MICROCOPY_DIAG.emptyEvidence);
    expect(view.gaps).toContain(MICROCOPY_DIAG.noVersionRef);
    expect(view.gaps).toContain(MICROCOPY_DIAG.noDeployRef);
    expect(MICROCOPY_DIAG.hint).toMatch(/não estabelece causalidade/i);
    expect(MICROCOPY_DIAG.notDiagnosis).toMatch(/diagnóstico confirmado/i);
  });
});
