import type { IncidentEvidence, SiteIncident } from "@prisma/client";
import { prisma } from "@/lib/db";
import { requireMembership } from "@/lib/org";
import { looksLikeSecret, looksLikeUrl } from "@/lib/synthetic-commerce";

export const EVIDENCE_TEXT_MAX = 2000;
export const EVIDENCE_MAX_ACTIVE_PER_INCIDENT = 20;

/** Retenção: mesma do incidente pai (sem purge temporal definido; cascade no site). */
export const INCIDENT_EVIDENCE_RETENTION_POLICY =
  "FOLLOWS_SITE_INCIDENT_LIFETIME" as const;

export const EVIDENCE_KIND = {
  MANUAL_OBSERVATION: "MANUAL_OBSERVATION",
  VERSION_REF: "VERSION_REF",
} as const;

export type EvidenceKind =
  (typeof EVIDENCE_KIND)[keyof typeof EVIDENCE_KIND];

export const EVIDENCE_SOURCE = {
  CLIENT_PROVIDED: "CLIENT_PROVIDED",
  SYNTHETIC: "SYNTHETIC",
} as const;

/**
 * Permissão de edição do incidente = membership na org
 * (mesmo gate de gravação de observações que abrem/atualizam incidentes).
 */
export async function requireIncidentEditPermission(
  userId: string,
  organizationId: string,
) {
  return requireMembership(userId, organizationId);
}

export const MICROCOPY_EVIDENCE = {
  title: "Evidências de diagnóstico (local)",
  hint: "Registros fornecidos localmente — evidência ≠ diagnóstico confirmado. Sem IA paga, rede ou anexos.",
  add: "Adicionar evidência",
  remove: "Remover da timeline",
  kind: "Tipo",
  manual: "Observação manual",
  versionRef: "Referência de versão",
  hypothesis: "Marcar como hipótese (não é diagnóstico)",
  description: "Descrição",
  version: "Identificador de versão (local)",
  occurredAt: "Horário do evento",
  source: "Origem",
  empty: "Nenhuma evidência ativa neste incidente.",
  labelEvidence: "Evidência",
  labelHypothesis: "Hipótese",
  labelNotDiagnosis: "Não constitui diagnóstico confirmado.",
} as const;

function containsForbiddenPayload(value: string): boolean {
  if (looksLikeUrl(value) || looksLikeSecret(value)) return true;
  // URL embutida no texto livre
  if (/https?:\/\//i.test(value) || /\/\/[^\s]+/i.test(value)) return true;
  return false;
}

export function validateEvidenceDescription(raw: string): string {
  const description = raw.trim();
  if (!description) throw new Error("DESCRIPTION_EMPTY");
  if (description.length > EVIDENCE_TEXT_MAX) {
    throw new Error("DESCRIPTION_TOO_LONG");
  }
  if (containsForbiddenPayload(description)) {
    throw new Error("DESCRIPTION_FORBIDDEN");
  }
  return description;
}

export function validateVersionRef(raw: string): string {
  const versionRef = raw.trim();
  if (!versionRef) throw new Error("VERSION_REF_EMPTY");
  if (versionRef.length > EVIDENCE_TEXT_MAX) {
    throw new Error("VERSION_REF_TOO_LONG");
  }
  if (containsForbiddenPayload(versionRef)) {
    throw new Error("VERSION_REF_FORBIDDEN");
  }
  return versionRef;
}

export function parseEvidenceKind(raw: string): EvidenceKind {
  if (raw === EVIDENCE_KIND.VERSION_REF) return EVIDENCE_KIND.VERSION_REF;
  if (raw === EVIDENCE_KIND.MANUAL_OBSERVATION) {
    return EVIDENCE_KIND.MANUAL_OBSERVATION;
  }
  throw new Error("EVIDENCE_KIND_INVALID");
}

async function requireIncidentInScope(
  organizationId: string,
  siteId: string,
  incidentId: string,
): Promise<SiteIncident> {
  const incident = await prisma.siteIncident.findFirst({
    where: { id: incidentId, organizationId, siteId },
  });
  if (!incident) throw new Error("INCIDENT_NOT_FOUND");
  return incident;
}

export async function listActiveEvidenceForIncident(
  userId: string,
  organizationId: string,
  siteId: string,
  incidentId: string,
): Promise<IncidentEvidence[]> {
  await requireIncidentEditPermission(userId, organizationId);
  await requireIncidentInScope(organizationId, siteId, incidentId);
  return prisma.incidentEvidence.findMany({
    where: {
      organizationId,
      siteId,
      incidentId,
      removedAt: null,
    },
    orderBy: [{ occurredAt: "desc" }, { id: "desc" }],
  });
}

export async function listActiveEvidenceForSite(
  userId: string,
  organizationId: string,
  siteId: string,
): Promise<IncidentEvidence[]> {
  await requireIncidentEditPermission(userId, organizationId);
  const site = await prisma.site.findFirst({
    where: { id: siteId, organizationId },
    select: { id: true },
  });
  if (!site) throw new Error("SITE_NOT_FOUND");
  return prisma.incidentEvidence.findMany({
    where: { organizationId, siteId, removedAt: null },
    orderBy: [{ occurredAt: "desc" }, { id: "desc" }],
  });
}

export async function addIncidentEvidence(
  userId: string,
  organizationId: string,
  siteId: string,
  incidentId: string,
  input: {
    evidenceKind: string;
    description: string;
    versionRef?: string;
    isHypothesis?: boolean;
    occurredAt?: Date;
    source?: string;
  },
): Promise<IncidentEvidence> {
  await requireIncidentEditPermission(userId, organizationId);
  await requireIncidentInScope(organizationId, siteId, incidentId);

  const evidenceKind = parseEvidenceKind(input.evidenceKind);
  const description = validateEvidenceDescription(input.description);
  let versionRef: string | null = null;
  if (evidenceKind === EVIDENCE_KIND.VERSION_REF) {
    versionRef = validateVersionRef(input.versionRef ?? "");
  } else if (input.versionRef && input.versionRef.trim()) {
    throw new Error("VERSION_REF_ONLY_FOR_VERSION_KIND");
  }

  const isHypothesis =
    evidenceKind === EVIDENCE_KIND.MANUAL_OBSERVATION &&
    Boolean(input.isHypothesis);

  const source =
    input.source === EVIDENCE_SOURCE.SYNTHETIC
      ? EVIDENCE_SOURCE.SYNTHETIC
      : EVIDENCE_SOURCE.CLIENT_PROVIDED;

  const occurredAt = input.occurredAt ?? new Date();

  return prisma.$transaction(async (tx) => {
    const active = await tx.incidentEvidence.count({
      where: { incidentId, organizationId, siteId, removedAt: null },
    });
    if (active >= EVIDENCE_MAX_ACTIVE_PER_INCIDENT) {
      throw new Error("EVIDENCE_LIMIT");
    }
    return tx.incidentEvidence.create({
      data: {
        organizationId,
        siteId,
        incidentId,
        evidenceKind,
        isHypothesis,
        source,
        occurredAt,
        description,
        versionRef,
        createdByUserId: userId,
      },
    });
  });
}

export async function softRemoveIncidentEvidence(
  userId: string,
  organizationId: string,
  siteId: string,
  evidenceId: string,
): Promise<IncidentEvidence> {
  await requireIncidentEditPermission(userId, organizationId);
  const existing = await prisma.incidentEvidence.findFirst({
    where: { id: evidenceId, organizationId, siteId, removedAt: null },
  });
  if (!existing) throw new Error("EVIDENCE_NOT_FOUND");

  return prisma.incidentEvidence.update({
    where: { id: existing.id },
    data: {
      removedAt: new Date(),
      removedByUserId: userId,
    },
  });
}

export function evidenceKindLabel(kind: string, isHypothesis: boolean): string {
  if (isHypothesis) return MICROCOPY_EVIDENCE.labelHypothesis;
  if (kind === EVIDENCE_KIND.VERSION_REF) return MICROCOPY_EVIDENCE.versionRef;
  return MICROCOPY_EVIDENCE.labelEvidence;
}

/**
 * Persiste aceite explícito de hipótese assistida (SPRINT-037).
 * Idempotente no mesmo acceptKey; não confirma causa nem dispara correção.
 */
export async function acceptAssistedHypothesisEvidence(
  userId: string,
  organizationId: string,
  siteId: string,
  incidentId: string,
  input: {
    description: string;
    acceptKey: string;
  },
): Promise<{ evidence: IncidentEvidence; created: boolean }> {
  await requireIncidentEditPermission(userId, organizationId);
  await requireIncidentInScope(organizationId, siteId, incidentId);

  const description = validateEvidenceDescription(input.description);
  const key = input.acceptKey.trim();
  if (!key) throw new Error("ACCEPT_KEY_EMPTY");

  const existing = await prisma.incidentEvidence.findMany({
    where: {
      organizationId,
      siteId,
      incidentId,
      removedAt: null,
      isHypothesis: true,
    },
  });
  const duplicate = existing.find((e) => e.description.includes(key));
  if (duplicate) {
    return { evidence: duplicate, created: false };
  }

  const evidence = await addIncidentEvidence(
    userId,
    organizationId,
    siteId,
    incidentId,
    {
      evidenceKind: EVIDENCE_KIND.MANUAL_OBSERVATION,
      description,
      isHypothesis: true,
      source: EVIDENCE_SOURCE.CLIENT_PROVIDED,
      occurredAt: new Date(),
    },
  );
  return { evidence, created: true };
}
