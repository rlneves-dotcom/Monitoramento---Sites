import { prisma } from "@/lib/db";
import { requireMembership } from "@/lib/org";

export const INCIDENT_NOTE_MAX = 500;
export const INCIDENT_NOTE_PAGE_SIZE = 50;
export const INCIDENT_NOTE_TZ = "America/Sao_Paulo";

export const MICROCOPY_INCIDENT_NOTES = {
  title: "Anotações manuais",
  hint: "Registro local append-only no incidente. Não altera a condição nem atribui causa automaticamente.",
  bodyLabel: "Anotação (obrigatória, até 500 caracteres)",
  bodyHint: "Texto simples. Sem rede e sem edição após gravar.",
  submit: "Registrar anotação",
  empty: "Nenhuma anotação neste incidente.",
  more: "Há anotações mais antigas além desta página.",
  recordedOk: "Anotação registrada.",
  tzLabel: INCIDENT_NOTE_TZ,
} as const;

export type IncidentManualNoteView = {
  id: string;
  body: string;
  createdAt: Date;
  createdByUserId: string;
  authorEmail: string | null;
};

export type IncidentManualNotesList = {
  items: IncidentManualNoteView[];
  hasMore: boolean;
  limit: number;
};

/** Texto obrigatório após trim; ≤ 500. */
export function normalizeIncidentNoteBody(raw: string): string {
  const trimmed = raw.trim();
  if (!trimmed) throw new Error("NOTE_EMPTY");
  if (trimmed.length > INCIDENT_NOTE_MAX) throw new Error("NOTE_TOO_LONG");
  return trimmed;
}

export function formatIncidentNoteAt(at: Date): string {
  return `${at.toLocaleString("pt-BR", {
    timeZone: INCIDENT_NOTE_TZ,
    dateStyle: "short",
    timeStyle: "medium",
  })} (${MICROCOPY_INCIDENT_NOTES.tzLabel})`;
}

async function requireIncidentInScope(
  organizationId: string,
  siteId: string,
  incidentId: string,
) {
  const incident = await prisma.siteIncident.findFirst({
    where: { id: incidentId, organizationId, siteId },
    select: { id: true, condition: true },
  });
  if (!incident) throw new Error("INCIDENT_NOT_FOUND");
  return incident;
}

/**
 * Lista append-only: mais recentes primeiro; ≤ 50.
 * Membership + incidente no escopo org/site.
 */
export async function listIncidentManualNotes(
  userId: string,
  organizationId: string,
  siteId: string,
  incidentId: string,
): Promise<IncidentManualNotesList> {
  await requireMembership(userId, organizationId);
  await requireIncidentInScope(organizationId, siteId, incidentId);

  const rows = await prisma.incidentManualNote.findMany({
    where: { organizationId, siteId, incidentId },
    orderBy: [{ createdAt: "desc" }, { id: "desc" }],
    take: INCIDENT_NOTE_PAGE_SIZE + 1,
  });
  const hasMore = rows.length > INCIDENT_NOTE_PAGE_SIZE;
  const page = hasMore ? rows.slice(0, INCIDENT_NOTE_PAGE_SIZE) : rows;

  const authorIds = [...new Set(page.map((r) => r.createdByUserId))];
  const authors =
    authorIds.length === 0
      ? []
      : await prisma.user.findMany({
          where: { id: { in: authorIds } },
          select: { id: true, email: true },
        });
  const emailById = new Map(authors.map((a) => [a.id, a.email]));

  return {
    items: page.map((r) => ({
      id: r.id,
      body: r.body,
      createdAt: r.createdAt,
      createdByUserId: r.createdByUserId,
      authorEmail: emailById.get(r.createdByUserId) ?? null,
    })),
    hasMore,
    limit: INCIDENT_NOTE_PAGE_SIZE,
  };
}

/**
 * Cria anotação append-only. Membership + incidente no escopo.
 * Não altera SiteIncident.condition nem causa.
 */
export async function createIncidentManualNote(
  userId: string,
  organizationId: string,
  siteId: string,
  incidentId: string,
  bodyRaw: string,
) {
  await requireMembership(userId, organizationId);
  const incident = await requireIncidentInScope(
    organizationId,
    siteId,
    incidentId,
  );
  const body = normalizeIncidentNoteBody(bodyRaw);

  const created = await prisma.incidentManualNote.create({
    data: {
      organizationId,
      siteId,
      incidentId: incident.id,
      createdByUserId: userId,
      body,
    },
  });

  // Garantia explícita: condition permanece intacta (sem update no incidente).
  return { note: created, preservedCondition: incident.condition };
}
