import type { IncidentEvidence } from "@prisma/client";
import { prisma } from "@/lib/db";
import { requireOrgAdministrator } from "@/lib/managerial-report";
import { looksLikeSecret, looksLikeUrl } from "@/lib/synthetic-commerce";

export const MICROCOPY_EVIDENCE_EXPORT = {
  download: "Exportar evidências (CSV)",
  hint: "Download local autenticado — somente evidências ativas deste incidente. Sem rede de saída.",
  adminOnly: "Exportação disponível apenas para administradores da organização.",
  redacted: "[REDACTED]",
} as const;

const CSV_HEADER =
  "id,evidenceKind,isHypothesis,source,occurredAt,description,versionRef,createdAt";

/** Escape CSV + aspas. */
export function csvEscapeCell(value: string): string {
  if (/[",\n\r]/.test(value)) return `"${value.replace(/"/g, '""')}"`;
  return value;
}

/**
 * Neutraliza fórmulas de planilha (=, +, -, @, tab, CR no início).
 * Prefixo apóstrofo literal preservado no texto exportado.
 */
export function neutralizeCsvFormula(value: string): string {
  if (/^[=+\-@\t\r]/.test(value)) {
    return `'${value}`;
  }
  return value;
}

/**
 * Sanitização na saída (defesa em profundidade, inclusive legados).
 * URLs e segredos → [REDACTED]; depois neutraliza fórmula.
 */
export function sanitizeExportText(raw: string | null | undefined): string {
  if (raw == null) return "";
  const value = String(raw);
  if (!value) return "";
  if (looksLikeUrl(value) || looksLikeSecret(value) || /https?:\/\//i.test(value)) {
    return MICROCOPY_EVIDENCE_EXPORT.redacted;
  }
  return neutralizeCsvFormula(value);
}

export function buildIncidentEvidenceCsv(
  evidences: Pick<
    IncidentEvidence,
    | "id"
    | "evidenceKind"
    | "isHypothesis"
    | "source"
    | "occurredAt"
    | "description"
    | "versionRef"
    | "createdAt"
  >[],
): string {
  const lines = [CSV_HEADER];
  for (const e of evidences) {
    const cells = [
      e.id,
      e.evidenceKind,
      e.isHypothesis ? "true" : "false",
      e.source,
      e.occurredAt.toISOString(),
      sanitizeExportText(e.description),
      sanitizeExportText(e.versionRef),
      e.createdAt.toISOString(),
    ].map((c) => csvEscapeCell(String(c)));
    lines.push(cells.join(","));
  }
  return lines.join("\n") + "\n";
}

/**
 * Lista evidências ativas do incidente no escopo org/site.
 * Authz: administrador (owner) + membership.
 */
export async function getIncidentEvidenceExport(
  userId: string,
  organizationId: string,
  siteId: string,
  incidentId: string,
): Promise<{ evidences: IncidentEvidence[]; incidentId: string }> {
  await requireOrgAdministrator(userId, organizationId);

  const incident = await prisma.siteIncident.findFirst({
    where: { id: incidentId, organizationId, siteId },
    select: { id: true },
  });
  if (!incident) throw new Error("INCIDENT_NOT_FOUND");

  const evidences = await prisma.incidentEvidence.findMany({
    where: {
      organizationId,
      siteId,
      incidentId,
      removedAt: null,
    },
    orderBy: [{ occurredAt: "desc" }, { id: "desc" }],
  });

  return { evidences, incidentId: incident.id };
}
