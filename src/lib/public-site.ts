/** Rotas e conteúdo da presença pública local (SPRINT-008). Sem domínio definitivo. */

export const PUBLIC_PATHS = [
  "/",
  "/disponibilidade-integridade",
  "/planos",
  "/faq",
] as const;

export type PublicPath = (typeof PUBLIC_PATHS)[number];

export const PRODUCT_NAME = "Monitoramento - Sites";

export const DEV_BANNER =
  "Em desenvolvimento — ambiente local, não publicado.";

/** Cabeçalho de não indexação até lançamento autorizado. */
export const NOINDEX_HEADER_VALUE = "noindex, nofollow";

export type PublicPlan = {
  name: string;
  priceLabel: string;
  sites: string;
  investigations: string;
  scope: string;
  plannedNote?: string;
};

/** Até 4 planos de entrada a partir de docs/02-planos-e-financas.md. */
export const ENTRY_PLANS: PublicPlan[] = [
  {
    name: "Free",
    priceLabel: "R$ 0,00/mês",
    sites: "1",
    investigations: "0",
    scope: "Monitoramento técnico; renderização e evidências limitadas (limites pendentes).",
  },
  {
    name: "Essential",
    priceLabel: "R$ 9,90/mês",
    sites: "1",
    investigations: "0",
    scope: "Integridade técnica e visual.",
  },
  {
    name: "Uptime",
    priceLabel: "R$ 19,90/mês",
    sites: "50",
    investigations: "0",
    scope: "Disponibilidade, sem análise visual.",
  },
  {
    name: "Integrity",
    priceLabel: "R$ 29,90/mês",
    sites: "5",
    investigations: "0",
    scope: "Integridade técnica e visual.",
  },
];

export const CONSULTATION_NOTE =
  "Planos personalizados (Enterprise e condições sob medida): Sob consulta. A contratação não está disponível nesta etapa.";

export type FaqItem = { question: string; answer: string };

/** Redação aprovada no HANDOFF-PROD-010 (GPT SEO). */
export const FAQ_ITEMS: FaqItem[] = [
  {
    question: "O que é o Monitoramento - Sites?",
    answer:
      "É um produto em desenvolvimento para acompanhar a disponibilidade e a integridade de sites.",
  },
  {
    question: "O que significa disponibilidade de um site?",
    answer:
      "É a capacidade de o site responder quando alguém tenta acessá-lo.",
  },
  {
    question: "O que significa integridade de um site?",
    answer:
      "É a conformidade da resposta ou do conteúdo do site com critérios esperados para a verificação.",
  },
  {
    question: "Onde ficam os avisos e as preferências da organização?",
    answer: "Na área autenticada da organização.",
  },
  {
    question: "Onde encontro informações sobre os planos?",
    answer:
      "Na página Planos, que reúne as opções documentadas para esta etapa.",
  },
  {
    question: "Posso contratar por esta página?",
    answer: "A contratação não está disponível nesta etapa de desenvolvimento.",
  },
];

export function isPublicPath(pathname: string): boolean {
  const normalized =
    pathname.length > 1 && pathname.endsWith("/")
      ? pathname.slice(0, -1)
      : pathname;
  return (PUBLIC_PATHS as readonly string[]).includes(normalized);
}
