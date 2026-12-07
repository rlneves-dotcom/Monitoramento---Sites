import type {
  IncidentEvidence,
  InternalAlert,
  SiteObservation,
} from "@prisma/client";
import { alertKindLabel } from "@/lib/alerts";
import { prisma } from "@/lib/db";
import { classificationLabel } from "@/lib/health";
import { evidenceKindLabel } from "@/lib/incident-evidence";
import { requireMembership } from "@/lib/org";

export const TIMELINE_ITEM_TYPE = {
  OBSERVATION: "OBSERVATION",
  EVIDENCE: "EVIDENCE",
  ALERT: "ALERT",
} as const;

export type TimelineItemType =
  (typeof TIMELINE_ITEM_TYPE)[keyof typeof TIMELINE_ITEM_TYPE];

/** Ordem de desempate por tipo: observação → evidência → aviso */
export const TIMELINE_TYPE_RANK: Record<TimelineItemType, number> = {
  OBSERVATION: 0,
  EVIDENCE: 1,
  ALERT: 2,
};

export const TIMELINE_FILTER = {
  ALL: "ALL",
  OBSERVATION: "OBSERVATION",
  EVIDENCE: "EVIDENCE",
  ALERT: "ALERT",
} as const;

export type TimelineFilter =
  (typeof TIMELINE_FILTER)[keyof typeof TIMELINE_FILTER];

export const MICROCOPY_TIMELINE = {
  title: "Linha do tempo unificada",
  hint: "Observações do site no intervalo do incidente, evidências e avisos locais. Associação temporal não estabelece causalidade.",
  empty: "Nenhum registro elegível neste incidente.",
  filterEmpty: "Nenhum evento deste tipo no incidente.",
  filterAll: "Todos",
  filterLegend: "Filtrar por tipo",
  filterBackAll: "Ver todos",
  typeObservation: "Observação",
  typeEvidence: "Evidência",
  typeAlert: "Aviso",
  originObservation: "Observação do site",
  originEvidence: "Evidência do incidente",
  originAlert: "Aviso interno",
  alertRead: "lido",
  alertUnread: "não lido",
  tzLabel: "America/Sao_Paulo",
} as const;

/** Filtro local: ALL = lista completa; tipo = subset na mesma ordem relativa. */
export function filterTimelineItems(
  items: IncidentTimelineItem[],
  filter: TimelineFilter,
): IncidentTimelineItem[] {
  if (filter === TIMELINE_FILTER.ALL) return items;
  return items.filter((item) => item.type === filter);
}

export function timelineFilterLabel(filter: TimelineFilter): string {
  switch (filter) {
    case TIMELINE_FILTER.ALL:
      return MICROCOPY_TIMELINE.filterAll;
    case TIMELINE_FILTER.OBSERVATION:
      return MICROCOPY_TIMELINE.typeObservation;
    case TIMELINE_FILTER.EVIDENCE:
      return MICROCOPY_TIMELINE.typeEvidence;
    case TIMELINE_FILTER.ALERT:
      return MICROCOPY_TIMELINE.typeAlert;
  }
}

export type IncidentTimelineItem = {
  id: string;
  type: TimelineItemType;
  at: Date;
  origin: string;
  summary: string;
  statusLabel: string | null;
};

export type IncidentTimelineView = {
  incidentId: string;
  items: IncidentTimelineItem[];
};

export function incidentTimelineWindow(
  incident: {
    startedAt: Date | null;
    recoveredAt: Date | null;
  },
  now: Date,
): { start: Date; end: Date } | null {
  if (!incident.startedAt) return null;
  const end = incident.recoveredAt ?? now;
  return { start: incident.startedAt, end };
}

export function observationInIncidentWindow(
  observedAt: Date,
  window: { start: Date; end: Date },
): boolean {
  const t = observedAt.getTime();
  return t >= window.start.getTime() && t <= window.end.getTime();
}

export function compareTimelineItems(
  a: IncidentTimelineItem,
  b: IncidentTimelineItem,
): number {
  const byAt = a.at.getTime() - b.at.getTime();
  if (byAt !== 0) return byAt;
  const byType = TIMELINE_TYPE_RANK[a.type] - TIMELINE_TYPE_RANK[b.type];
  if (byType !== 0) return byType;
  return a.id.localeCompare(b.id);
}

export function buildIncidentTimelineItems(input: {
  observations: Pick<
    SiteObservation,
    "id" | "observedAt" | "classification" | "availabilityResult" | "source"
  >[];
  evidences: Pick<
    IncidentEvidence,
    "id" | "occurredAt" | "evidenceKind" | "isHypothesis" | "source" | "removedAt"
  >[];
  alerts: Pick<
    InternalAlert,
    "id" | "createdAt" | "kind" | "source" | "readAt"
  >[];
}): IncidentTimelineItem[] {
  const items: IncidentTimelineItem[] = [];

  for (const o of input.observations) {
    items.push({
      id: o.id,
      type: TIMELINE_ITEM_TYPE.OBSERVATION,
      at: o.observedAt,
      origin: MICROCOPY_TIMELINE.originObservation,
      summary: `${classificationLabel(o.classification)} · ${o.availabilityResult} · ${o.source}`,
      statusLabel: null,
    });
  }

  for (const e of input.evidences) {
    if (e.removedAt) continue;
    items.push({
      id: e.id,
      type: TIMELINE_ITEM_TYPE.EVIDENCE,
      at: e.occurredAt,
      origin: MICROCOPY_TIMELINE.originEvidence,
      summary: `${evidenceKindLabel(e.evidenceKind, e.isHypothesis)} · ${e.source}`,
      statusLabel: null,
    });
  }

  for (const a of input.alerts) {
    items.push({
      id: a.id,
      type: TIMELINE_ITEM_TYPE.ALERT,
      at: a.createdAt,
      origin: MICROCOPY_TIMELINE.originAlert,
      summary: `${alertKindLabel(a.kind)} · ${a.source}`,
      statusLabel: a.readAt
        ? MICROCOPY_TIMELINE.alertRead
        : MICROCOPY_TIMELINE.alertUnread,
    });
  }

  return items.sort(compareTimelineItems);
}

export function timelineTypeLabel(type: TimelineItemType): string {
  switch (type) {
    case TIMELINE_ITEM_TYPE.OBSERVATION:
      return MICROCOPY_TIMELINE.typeObservation;
    case TIMELINE_ITEM_TYPE.EVIDENCE:
      return MICROCOPY_TIMELINE.typeEvidence;
    case TIMELINE_ITEM_TYPE.ALERT:
      return MICROCOPY_TIMELINE.typeAlert;
  }
}

export function formatTimelineAt(at: Date): string {
  return `${at.toLocaleString("pt-BR", {
    timeZone: MICROCOPY_TIMELINE.tzLabel,
    dateStyle: "short",
    timeStyle: "medium",
  })} (${MICROCOPY_TIMELINE.tzLabel})`;
}

/**
 * Timeline unificada do incidente — membership + incidente no escopo org/site.
 * Avisos somente do userId autenticado. Sem rede/causalidade.
 */
export async function getIncidentUnifiedTimeline(
  userId: string,
  organizationId: string,
  siteId: string,
  incidentId: string,
  now = new Date(),
): Promise<IncidentTimelineView> {
  await requireMembership(userId, organizationId);

  const incident = await prisma.siteIncident.findFirst({
    where: { id: incidentId, organizationId, siteId },
  });
  if (!incident) throw new Error("INCIDENT_NOT_FOUND");

  const window = incidentTimelineWindow(incident, now);

  const [observations, evidences, alerts] = await Promise.all([
    window
      ? prisma.siteObservation.findMany({
          where: {
            organizationId,
            siteId,
            observedAt: {
              gte: window.start,
              lte: window.end,
            },
          },
          select: {
            id: true,
            observedAt: true,
            classification: true,
            availabilityResult: true,
            source: true,
          },
        })
      : Promise.resolve([]),
    prisma.incidentEvidence.findMany({
      where: {
        organizationId,
        siteId,
        incidentId,
        removedAt: null,
      },
      select: {
        id: true,
        occurredAt: true,
        evidenceKind: true,
        isHypothesis: true,
        source: true,
        removedAt: true,
      },
    }),
    prisma.internalAlert.findMany({
      where: {
        organizationId,
        siteId,
        incidentId,
        userId,
      },
      select: {
        id: true,
        createdAt: true,
        kind: true,
        source: true,
        readAt: true,
      },
    }),
  ]);

  return {
    incidentId,
    items: buildIncidentTimelineItems({
      observations,
      evidences,
      alerts,
    }),
  };
}
