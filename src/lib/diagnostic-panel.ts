import type {
  IncidentEvidence,
  SiteIncident,
  SiteObservation,
  SiteVersionDeployContext,
} from "@prisma/client";
import { requireMembership } from "@/lib/org";
import { EVIDENCE_KIND } from "@/lib/incident-evidence";
import {
  isActiveDeployRecord,
  selectNearbyDeploysForIncident,
} from "@/lib/version-deploy-context";

export const DIAG_OBS_LIMIT = 20;
export const DIAG_EVIDENCE_LIMIT = 20;
export const DIAG_OBS_WINDOW_MS = 24 * 60 * 60 * 1000;

export const MICROCOPY_DIAG = {
  title: "Painel de diagnóstico de funcionamento",
  hint: "Visão autenticada do contexto disponível. Associação temporal não estabelece causalidade. Sem causa raiz automática.",
  notDiagnosis: "Não constitui diagnóstico confirmado.",
  observations: "Observações",
  evidences: "Evidências fornecidas",
  hypotheses: "Hipóteses (não avaliadas como diagnóstico)",
  versionDeploy: "Referências de versão e deploy",
  gaps: "Lacunas",
  emptyObs: "Nenhuma observação na janela.",
  emptyEvidence: "Nenhuma evidência fornecida neste incidente.",
  emptyHypothesis: "Nenhuma hipótese registrada.",
  truncated: "Lista truncada — exibindo os itens mais recentes.",
  noIncidentTime: "Janela de observações não pode ser determinada (incidente sem horário).",
  noVersionRef: "Sem referência de versão",
  noDeployRef: "Sem referência de deploy próxima à ocorrência",
  deployBefore: "Deploy registrado antes da ocorrência",
  deployAfter: "Deploy registrado depois da ocorrência",
  deployAt: "Deploy registrado no horário da ocorrência",
  selectIncident: "Selecione um incidente na lista abaixo para ver o contexto.",
  noIncidents: "Nenhum incidente neste site.",
} as const;

export type DiagnosticObservationSlice = {
  status: "NO_INCIDENT_TIME" | "EMPTY" | "OK";
  items: SiteObservation[];
  totalMatching: number;
  truncated: boolean;
};

export type DiagnosticEvidenceSlice = {
  evidences: IncidentEvidence[];
  hypotheses: IncidentEvidence[];
  evidenceTruncated: boolean;
  hypothesisTruncated: boolean;
  totalEvidences: number;
  totalHypotheses: number;
};

export type DiagnosticDeployRelation = "BEFORE" | "AFTER" | "AT";

export type DiagnosticDeployItem = {
  record: SiteVersionDeployContext;
  relation: DiagnosticDeployRelation;
  label: string;
};

export type DiagnosticVersionDeploySlice = {
  versionRefs: IncidentEvidence[];
  deploys: DiagnosticDeployItem[];
  missingVersion: boolean;
  missingDeploy: boolean;
};

export type IncidentDiagnosticView = {
  incident: SiteIncident;
  observations: DiagnosticObservationSlice;
  evidence: DiagnosticEvidenceSlice;
  versionDeploy: DiagnosticVersionDeploySlice;
  gaps: string[];
};

/** Observações nas 24h anteriores ao startedAt (inclusive). */
export function selectObservationsForIncidentWindow(
  incident: Pick<SiteIncident, "startedAt"> | { startedAt: Date | null },
  observations: SiteObservation[],
  limit = DIAG_OBS_LIMIT,
): DiagnosticObservationSlice {
  if (!incident.startedAt) {
    return {
      status: "NO_INCIDENT_TIME",
      items: [],
      totalMatching: 0,
      truncated: false,
    };
  }
  const end = incident.startedAt.getTime();
  const start = end - DIAG_OBS_WINDOW_MS;
  const matching = observations
    .filter((o) => {
      const t = o.observedAt.getTime();
      return t >= start && t <= end;
    })
    .sort((a, b) => {
      const d = b.observedAt.getTime() - a.observedAt.getTime();
      if (d !== 0) return d;
      return b.id.localeCompare(a.id);
    });
  return {
    status: matching.length === 0 ? "EMPTY" : "OK",
    items: matching.slice(0, limit),
    totalMatching: matching.length,
    truncated: matching.length > limit,
  };
}

export function selectEvidenceForIncident(
  incidentId: string,
  evidences: IncidentEvidence[],
  limit = DIAG_EVIDENCE_LIMIT,
): DiagnosticEvidenceSlice {
  const forIncident = evidences
    .filter(
      (e) =>
        e.incidentId === incidentId &&
        !e.removedAt &&
        e.evidenceKind !== EVIDENCE_KIND.VERSION_REF,
    )
    .sort((a, b) => {
      const d = b.occurredAt.getTime() - a.occurredAt.getTime();
      if (d !== 0) return d;
      return b.id.localeCompare(a.id);
    });

  const hypothesesAll = forIncident.filter((e) => e.isHypothesis);
  const evidencesAll = forIncident.filter((e) => !e.isHypothesis);

  return {
    evidences: evidencesAll.slice(0, limit),
    hypotheses: hypothesesAll.slice(0, limit),
    evidenceTruncated: evidencesAll.length > limit,
    hypothesisTruncated: hypothesesAll.length > limit,
    totalEvidences: evidencesAll.length,
    totalHypotheses: hypothesesAll.length,
  };
}

export function deployRelationLabel(
  relation: DiagnosticDeployRelation,
): string {
  if (relation === "BEFORE") return MICROCOPY_DIAG.deployBefore;
  if (relation === "AFTER") return MICROCOPY_DIAG.deployAfter;
  return MICROCOPY_DIAG.deployAt;
}

export function selectVersionDeployForIncident(
  incident: SiteIncident,
  evidences: IncidentEvidence[],
  deploys: SiteVersionDeployContext[],
  now = new Date(),
): DiagnosticVersionDeploySlice {
  const versionRefs = evidences.filter(
    (e) =>
      e.incidentId === incident.id &&
      !e.removedAt &&
      e.evidenceKind === EVIDENCE_KIND.VERSION_REF,
  );

  const nearby = selectNearbyDeploysForIncident(incident, deploys, now);
  const deployItems: DiagnosticDeployItem[] = [];
  if (incident.startedAt && nearby.status === "OK") {
    const t0 = incident.startedAt.getTime();
    for (const { record } of nearby.items) {
      if (!isActiveDeployRecord(record, now)) continue;
      const delta = record.deployedAt.getTime() - t0;
      const relation: DiagnosticDeployRelation =
        delta < 0 ? "BEFORE" : delta > 0 ? "AFTER" : "AT";
      deployItems.push({
        record,
        relation,
        label: deployRelationLabel(relation),
      });
    }
  }

  return {
    versionRefs,
    deploys: deployItems,
    missingVersion: versionRefs.length === 0,
    missingDeploy: deployItems.length === 0,
  };
}

export function buildIncidentGaps(
  observations: DiagnosticObservationSlice,
  evidence: DiagnosticEvidenceSlice,
  versionDeploy: DiagnosticVersionDeploySlice,
): string[] {
  const gaps: string[] = [];
  if (observations.status === "NO_INCIDENT_TIME") {
    gaps.push(MICROCOPY_DIAG.noIncidentTime);
  } else if (observations.status === "EMPTY") {
    gaps.push(MICROCOPY_DIAG.emptyObs);
  }
  if (evidence.totalEvidences === 0 && evidence.totalHypotheses === 0) {
    gaps.push(MICROCOPY_DIAG.emptyEvidence);
  }
  if (versionDeploy.missingVersion) {
    gaps.push(MICROCOPY_DIAG.noVersionRef);
  }
  if (versionDeploy.missingDeploy) {
    gaps.push(MICROCOPY_DIAG.noDeployRef);
  }
  return gaps;
}

export function buildIncidentDiagnosticView(
  incident: SiteIncident,
  observations: SiteObservation[],
  evidences: IncidentEvidence[],
  deploys: SiteVersionDeployContext[],
  now = new Date(),
): IncidentDiagnosticView {
  const obs = selectObservationsForIncidentWindow(incident, observations);
  const ev = selectEvidenceForIncident(incident.id, evidences);
  const vd = selectVersionDeployForIncident(
    incident,
    evidences,
    deploys,
    now,
  );
  return {
    incident,
    observations: obs,
    evidence: ev,
    versionDeploy: vd,
    gaps: buildIncidentGaps(obs, ev, vd),
  };
}

/**
 * Monta visões por incidente (página do site; sem rota nova).
 * Authz: requireMembership + dados já escopados pelo caller.
 */
export async function buildDiagnosticPanelForSite(
  userId: string,
  organizationId: string,
  incidents: SiteIncident[],
  observations: SiteObservation[],
  evidences: IncidentEvidence[],
  deploys: SiteVersionDeployContext[],
  options?: { selectedIncidentId?: string | null },
): Promise<{
  selected: IncidentDiagnosticView | null;
  views: IncidentDiagnosticView[];
}> {
  await requireMembership(userId, organizationId);
  const views = incidents.map((inc) =>
    buildIncidentDiagnosticView(inc, observations, evidences, deploys),
  );
  if (views.length === 0) {
    return { selected: null, views: [] };
  }
  const selectedId = options?.selectedIncidentId;
  const selected =
    (selectedId
      ? views.find((v) => v.incident.id === selectedId)
      : null) ?? views[0];
  return { selected, views };
}
