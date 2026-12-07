/**
 * Onboarding SPRINT-033 — progresso derivado de registros existentes.
 * Sem flag de conclusão; se o último site for removido, o passo 2 volta a pendente.
 */

export const MICROCOPY_ONBOARDING = {
  title: "Primeiros passos",
  hint: "Orientações para o primeiro uso — sem publicação nem provisionamento externo.",
  stepOrg: "Criar organização",
  stepSite: "Cadastrar o primeiro site",
  stepOrgDone: "Organização criada",
  stepSiteDone: "Primeiro site cadastrado",
  firstActionDone: "Primeira ação concluída: organização criada.",
  complete: "Onboarding completo: organização com pelo menos um site.",
  emptyNoOrg: "Crie uma organização para começar a gerenciar sites.",
  emptyNoSite: "Cadastre o primeiro site nesta organização para concluir o onboarding.",
  unavailableData:
    "Não foi possível carregar o progresso do onboarding. Tente novamente.",
  retry: "Tentar novamente",
  unavailableResourcesTitle: "Ainda não disponíveis neste onboarding",
  nextOrg: "Próximo: criar a organização abaixo.",
  nextSite: "Próximo: cadastrar o primeiro site.",
  nextSelectOrg: "Selecione uma organização para cadastrar o primeiro site.",
} as const;

/** Lista fechada GO — fora do checklist. */
export const ONBOARDING_UNAVAILABLE_RESOURCES = [
  "e-mail",
  "OAuth",
  "tour pago",
  "provisionamento",
  "publicação",
] as const;

export type OnboardingStepId = "create_org" | "create_site";

export type OnboardingStepState = "pending" | "done";

export type OnboardingProgress = {
  /** Dados carregados com sucesso. */
  loaded: true;
  hasOrganization: boolean;
  hasSite: boolean;
  /** Primeira ação = org criada. */
  firstActionComplete: boolean;
  /** Onboarding completo = org com ≥1 site. */
  onboardingComplete: boolean;
  steps: Array<{
    id: OnboardingStepId;
    state: OnboardingStepState;
  }>;
};

export type OnboardingUnavailable = {
  loaded: false;
};

export type OnboardingView = OnboardingProgress | OnboardingUnavailable;

/**
 * Progresso a partir de contagens já obtidas no servidor autenticado.
 * `organizationCount` / `siteCount` devem refletir o contexto atual
 * (usuário na lista de orgs; org selecionada na lista de sites).
 */
export function deriveOnboardingProgress(input: {
  organizationCount: number;
  siteCount: number;
}): OnboardingProgress {
  const hasOrganization = input.organizationCount > 0;
  const hasSite = hasOrganization && input.siteCount > 0;
  return {
    loaded: true,
    hasOrganization,
    hasSite,
    firstActionComplete: hasOrganization,
    onboardingComplete: hasOrganization && hasSite,
    steps: [
      {
        id: "create_org",
        state: hasOrganization ? "done" : "pending",
      },
      {
        id: "create_site",
        state: hasSite ? "done" : "pending",
      },
    ],
  };
}

export function onboardingUnavailable(): OnboardingUnavailable {
  return { loaded: false };
}
