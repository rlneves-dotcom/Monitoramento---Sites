import type { Membership } from "@prisma/client";
import { APP_LOG_RETENTION_DAYS } from "@/lib/app-log-import";
import { OBSERVATION_RETENTION } from "@/lib/health";
import { INCIDENT_EVIDENCE_RETENTION_POLICY } from "@/lib/incident-evidence";
import { requireMembership } from "@/lib/org";
import { VERSION_DEPLOY_RETENTION_DAYS } from "@/lib/version-deploy-context";

export const MICROCOPY_RETENTION = {
  title: "Retenção e privacidade",
  subtitle: "Política efetiva vigente (somente leitura).",
  hint: "Valores exibidos refletem as regras já aplicadas no produto. Esta tela não altera prazos, não cria preferências editáveis e não exclui dados.",
  ownerOnly:
    "Somente o owner da organização pode consultar a política efetiva de retenção e privacidade.",
  kindQuantity: "Limite de quantidade",
  kindDays: "Prazo em dias",
  kindLifecycle: "Ciclo de vida",
  observations: "Observações",
  appLogs: "Logs da aplicação (importação)",
  versionDeploy: "Contexto de versão e deploy",
  evidences: "Evidências de incidente",
  observationsDetail:
    "Mantém até o limite de registros mais recentes por site (recorte vigente).",
  appLogsDetail:
    "Conteúdo e metadados elegíveis a purge lazy após o prazo, conforme regra vigente.",
  versionDeployDetail:
    "Conteúdo elegível a purge lazy após o prazo; metadados de auditoria seguem a regra vigente.",
  evidencesDetail:
    "Permanecem vinculadas ao ciclo de vida do incidente (sem prazo próprio configurável nesta entrega).",
  sameForAllOrgs:
    "Organizações novas e existentes seguem as mesmas regras vigentes, inclusive para dados já armazenados.",
} as const;

export type RetentionRuleKind = "QUANTITY" | "DAYS" | "LIFECYCLE";

export type EffectiveRetentionRule = {
  id: "observations" | "app_logs" | "version_deploy" | "evidences";
  label: string;
  kind: RetentionRuleKind;
  kindLabel: string;
  valueLabel: string;
  detail: string;
};

export type EffectiveRetentionPolicy = {
  rules: EffectiveRetentionRule[];
  sameForAllOrgs: true;
  configurable: false;
};

/** Política efetiva = constantes vigentes (fonte única para a UI). */
export function getEffectiveRetentionPolicy(): EffectiveRetentionPolicy {
  return {
    configurable: false,
    sameForAllOrgs: true,
    rules: [
      {
        id: "observations",
        label: MICROCOPY_RETENTION.observations,
        kind: "QUANTITY",
        kindLabel: MICROCOPY_RETENTION.kindQuantity,
        valueLabel: `${OBSERVATION_RETENTION} registros`,
        detail: MICROCOPY_RETENTION.observationsDetail,
      },
      {
        id: "app_logs",
        label: MICROCOPY_RETENTION.appLogs,
        kind: "DAYS",
        kindLabel: MICROCOPY_RETENTION.kindDays,
        valueLabel: `${APP_LOG_RETENTION_DAYS} dias`,
        detail: MICROCOPY_RETENTION.appLogsDetail,
      },
      {
        id: "version_deploy",
        label: MICROCOPY_RETENTION.versionDeploy,
        kind: "DAYS",
        kindLabel: MICROCOPY_RETENTION.kindDays,
        valueLabel: `${VERSION_DEPLOY_RETENTION_DAYS} dias`,
        detail: MICROCOPY_RETENTION.versionDeployDetail,
      },
      {
        id: "evidences",
        label: MICROCOPY_RETENTION.evidences,
        kind: "LIFECYCLE",
        kindLabel: MICROCOPY_RETENTION.kindLifecycle,
        valueLabel: INCIDENT_EVIDENCE_RETENTION_POLICY,
        detail: MICROCOPY_RETENTION.evidencesDetail,
      },
    ],
  };
}

function requireOwner(role: string): asserts role is "owner" {
  if (role !== "owner") throw new Error("RETENTION_NOT_OWNER");
}

/**
 * Leitura autenticada da política efetiva — somente owner da org.
 * Sem alteração de prazos, preferências editáveis, migration ou purge.
 */
export async function getOrgRetentionPolicyView(
  userId: string,
  organizationId: string,
): Promise<EffectiveRetentionPolicy> {
  const membership: Membership = await requireMembership(
    userId,
    organizationId,
  );
  requireOwner(membership.role);
  return getEffectiveRetentionPolicy();
}
