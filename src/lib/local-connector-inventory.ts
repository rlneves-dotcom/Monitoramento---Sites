import type { Site } from "@prisma/client";
import { prisma } from "@/lib/db";
import { isLocalProbeSite, OBS_SOURCE } from "@/lib/health";
import { requireOrgAdministrator } from "@/lib/managerial-report";

/** Catálogo fechado do GO SPRINT-040 (ordem fixa). */
export const LOCAL_CONNECTOR_CATALOG = [
  { id: "probe", name: "Probe / observação local" },
  { id: "keyword", name: "Integridade por palavra-chave" },
  { id: "commerce", name: "Jornada comercial sintética" },
  { id: "deploy", name: "Contexto de versão e deploy" },
  { id: "logs", name: "Importação de logs de aplicação" },
  { id: "evidence", name: "Evidências de incidente" },
  { id: "alerts", name: "Alertas internos" },
  { id: "maintenance", name: "Janelas de manutenção" },
] as const;

export type LocalConnectorId =
  (typeof LOCAL_CONNECTOR_CATALOG)[number]["id"];

export const CONNECTOR_STATE = {
  CONFIGURADO: "CONFIGURADO",
  PRESENTE: "PRESENTE",
  AUSENTE: "AUSENTE",
} as const;

export type ConnectorState =
  (typeof CONNECTOR_STATE)[keyof typeof CONNECTOR_STATE];

export const MICROCOPY_CONNECTOR_INVENTORY = {
  title: "Inventário de conectores locais",
  hint: "Somente leitura — estados derivados de dados locais. Sem rede, credenciais ou ativação.",
  state: "Estado",
  adminOnly: "Disponível apenas para administradores da organização.",
} as const;

export type LocalConnectorSignals = {
  probeIsLocalSite: boolean;
  hasLocalObservations: boolean;
  hasAnyObservations: boolean;
  hasKeywordExpectation: boolean;
  hasKeywordFixturesOrResults: boolean;
  hasCommerceJourneys: boolean;
  hasCommerceResults: boolean;
  hasActiveDeploys: boolean;
  hasInactiveDeploys: boolean;
  hasActiveLogBatches: boolean;
  hasInactiveLogBatches: boolean;
  hasActiveEvidence: boolean;
  hasInactiveEvidence: boolean;
  hasSiteAlerts: boolean;
  hasActiveMaintenance: boolean;
  hasCanceledMaintenance: boolean;
};

export type LocalConnectorItem = {
  id: LocalConnectorId;
  name: string;
  state: ConnectorState;
};

function pickState(
  configured: boolean,
  present: boolean,
): ConnectorState {
  if (configured) return CONNECTOR_STATE.CONFIGURADO;
  if (present) return CONNECTOR_STATE.PRESENTE;
  return CONNECTOR_STATE.AUSENTE;
}

/**
 * Cálculo determinístico (puro). UI recebe só nome + estado.
 * Mapeamento documentado em docs/94-evidencia-sprint-040.md.
 */
export function buildLocalConnectorInventory(
  signals: LocalConnectorSignals,
): LocalConnectorItem[] {
  return LOCAL_CONNECTOR_CATALOG.map((entry) => {
    let state: ConnectorState;
    switch (entry.id) {
      case "probe":
        state = pickState(
          signals.probeIsLocalSite,
          signals.hasLocalObservations || signals.hasAnyObservations,
        );
        break;
      case "keyword":
        state = pickState(
          signals.hasKeywordExpectation,
          signals.hasKeywordFixturesOrResults,
        );
        break;
      case "commerce":
        state = pickState(
          signals.hasCommerceJourneys,
          signals.hasCommerceResults,
        );
        break;
      case "deploy":
        state = pickState(
          signals.hasActiveDeploys,
          signals.hasInactiveDeploys,
        );
        break;
      case "logs":
        state = pickState(
          signals.hasActiveLogBatches,
          signals.hasInactiveLogBatches,
        );
        break;
      case "evidence":
        state = pickState(
          signals.hasActiveEvidence,
          signals.hasInactiveEvidence,
        );
        break;
      case "alerts":
        state = pickState(signals.hasSiteAlerts, false);
        break;
      case "maintenance":
        state = pickState(
          signals.hasActiveMaintenance,
          signals.hasCanceledMaintenance,
        );
        break;
      default:
        state = CONNECTOR_STATE.AUSENTE;
    }
    return { id: entry.id, name: entry.name, state };
  });
}

export function connectorStateLabel(state: ConnectorState): string {
  return state;
}

/**
 * Coleta sinais locais (sem conteúdo/segredos) e monta inventário.
 * Authz: administrador (owner) + escopo org/site.
 */
export async function getLocalConnectorInventoryForSite(
  userId: string,
  organizationId: string,
  siteId: string,
): Promise<LocalConnectorItem[]> {
  await requireOrgAdministrator(userId, organizationId);

  const site = await prisma.site.findFirst({
    where: { id: siteId, organizationId },
  });
  if (!site) throw new Error("SITE_NOT_FOUND");

  const [
    localObs,
    anyObs,
    keywordExpectation,
    keywordFixture,
    keywordResult,
    commerceJourney,
    commerceResult,
    activeDeploy,
    inactiveDeploy,
    activeLog,
    inactiveLog,
    activeEvidence,
    inactiveEvidence,
    siteAlert,
    activeMaintenance,
    canceledMaintenance,
  ] = await Promise.all([
    prisma.siteObservation.findFirst({
      where: { organizationId, siteId, source: OBS_SOURCE.LOCAL },
      select: { id: true },
    }),
    prisma.siteObservation.findFirst({
      where: { organizationId, siteId },
      select: { id: true },
    }),
    prisma.siteKeywordExpectation.findUnique({
      where: { siteId },
      select: { id: true },
    }),
    prisma.localContentFixture.findFirst({
      where: { organizationId, siteId },
      select: { id: true },
    }),
    prisma.keywordIntegrityResult.findFirst({
      where: { organizationId, siteId },
      select: { id: true },
    }),
    prisma.syntheticCommerceJourney.findFirst({
      where: { organizationId, siteId },
      select: { id: true },
    }),
    prisma.syntheticCommerceStepResult.findFirst({
      where: { organizationId, siteId },
      select: { id: true },
    }),
    prisma.siteVersionDeployContext.findFirst({
      where: { organizationId, siteId, removedAt: null, contentPurgedAt: null },
      select: { id: true },
    }),
    prisma.siteVersionDeployContext.findFirst({
      where: {
        organizationId,
        siteId,
        OR: [{ removedAt: { not: null } }, { contentPurgedAt: { not: null } }],
      },
      select: { id: true },
    }),
    prisma.appLogImportBatch.findFirst({
      where: { organizationId, siteId, removedAt: null },
      select: { id: true },
    }),
    prisma.appLogImportBatch.findFirst({
      where: { organizationId, siteId, removedAt: { not: null } },
      select: { id: true },
    }),
    prisma.incidentEvidence.findFirst({
      where: { organizationId, siteId, removedAt: null },
      select: { id: true },
    }),
    prisma.incidentEvidence.findFirst({
      where: { organizationId, siteId, removedAt: { not: null } },
      select: { id: true },
    }),
    prisma.internalAlert.findFirst({
      where: { organizationId, siteId },
      select: { id: true },
    }),
    prisma.maintenanceWindow.findFirst({
      where: { organizationId, siteId, canceledAt: null },
      select: { id: true },
    }),
    prisma.maintenanceWindow.findFirst({
      where: { organizationId, siteId, canceledAt: { not: null } },
      select: { id: true },
    }),
  ]);

  const signals: LocalConnectorSignals = {
    probeIsLocalSite: isLocalProbeSite(site as Pick<Site, "hostnameNormalized">),
    hasLocalObservations: Boolean(localObs),
    hasAnyObservations: Boolean(anyObs),
    hasKeywordExpectation: Boolean(keywordExpectation),
    hasKeywordFixturesOrResults: Boolean(keywordFixture || keywordResult),
    hasCommerceJourneys: Boolean(commerceJourney),
    hasCommerceResults: Boolean(commerceResult),
    hasActiveDeploys: Boolean(activeDeploy),
    hasInactiveDeploys: Boolean(inactiveDeploy),
    hasActiveLogBatches: Boolean(activeLog),
    hasInactiveLogBatches: Boolean(inactiveLog),
    hasActiveEvidence: Boolean(activeEvidence),
    hasInactiveEvidence: Boolean(inactiveEvidence),
    hasSiteAlerts: Boolean(siteAlert),
    hasActiveMaintenance: Boolean(activeMaintenance),
    hasCanceledMaintenance: Boolean(canceledMaintenance),
  };

  return buildLocalConnectorInventory(signals);
}
