/**
 * JSON-LD factual para PUBLIC_PATHS (SPRINT-092 / docs/203).
 * Sem domínio de produção; offers omitidos na home.
 */
import {
  CONSULTATION_NOTE,
  ENTRY_PLANS,
  FAQ_ITEMS,
  PRODUCT_NAME,
  type PublicPath,
} from "@/lib/public-site";

const CONTEXT = "https://schema.org" as const;

export type JsonLdGraph = Record<string, unknown> | Record<string, unknown>[];

const HOME_DESCRIPTION =
  "Acompanhe se o seu site responde e se o conteúdo permanece conforme o esperado. Produto em desenvolvimento, ambiente local.";

const AVAIL_DESCRIPTION =
  "Diferença entre disponibilidade (o site responde) e integridade (a resposta está conforme o esperado). Conteúdo factual, produto em desenvolvimento.";

const PLANOS_DESCRIPTION =
  "Planos de entrada de referência documentados para o Monitoramento - Sites. Valores conforme a documentação interna; contratação indisponível nesta etapa.";

const FAQ_DESCRIPTION =
  "Perguntas frequentes sobre o Monitoramento - Sites: disponibilidade, integridade, avisos, planos e contratação nesta etapa de desenvolvimento.";

/** Extrai preço decimal BRL a partir de priceLabel tipo "R$ 9,90/mês". */
export function parsePlanPriceBrl(priceLabel: string): string {
  const m = priceLabel.match(/R\$\s*([\d.]+),(\d{2})/);
  if (!m) return "0.00";
  const whole = m[1]!.replace(/\./g, "");
  return `${whole}.${m[2]}`;
}

export function buildHomeJsonLd(): JsonLdGraph {
  return [
    {
      "@context": CONTEXT,
      "@type": "WebSite",
      name: PRODUCT_NAME,
      description: HOME_DESCRIPTION,
      inLanguage: "pt-BR",
    },
    {
      "@context": CONTEXT,
      "@type": "SoftwareApplication",
      name: PRODUCT_NAME,
      description: HOME_DESCRIPTION,
      applicationCategory: "BusinessApplication",
      operatingSystem: "Web",
      inLanguage: "pt-BR",
    },
  ];
}

export function buildAvailabilityJsonLd(): JsonLdGraph {
  return {
    "@context": CONTEXT,
    "@type": "WebPage",
    name: `Disponibilidade e integridade — ${PRODUCT_NAME}`,
    description: AVAIL_DESCRIPTION,
    inLanguage: "pt-BR",
    isPartOf: {
      "@type": "WebSite",
      name: PRODUCT_NAME,
    },
    about: [
      "Disponibilidade: capacidade de o site responder quando alguém tenta acessá-lo.",
      "Integridade: conformidade da resposta ou do conteúdo com critérios esperados.",
    ],
  };
}

export function buildPlanosJsonLd(): JsonLdGraph {
  const offers = ENTRY_PLANS.map((plan, index) => ({
    "@type": "Offer",
    position: index + 1,
    name: plan.name,
    description: plan.scope,
    price: parsePlanPriceBrl(plan.priceLabel),
    priceCurrency: "BRL",
    availability: "https://schema.org/OfflineOnly",
  }));

  return {
    "@context": CONTEXT,
    "@type": "WebPage",
    name: `Planos — ${PRODUCT_NAME}`,
    description: PLANOS_DESCRIPTION,
    inLanguage: "pt-BR",
    mainEntity: {
      "@type": "ItemList",
      itemListElement: offers,
      description: CONSULTATION_NOTE,
    },
  };
}

export function buildFaqJsonLd(): JsonLdGraph {
  return {
    "@context": CONTEXT,
    "@type": "FAQPage",
    name: `FAQ — ${PRODUCT_NAME}`,
    description: FAQ_DESCRIPTION,
    inLanguage: "pt-BR",
    mainEntity: FAQ_ITEMS.map((item) => ({
      "@type": "Question",
      name: item.question,
      acceptedAnswer: {
        "@type": "Answer",
        text: item.answer,
      },
    })),
  };
}

export function jsonLdForPublicPath(path: PublicPath): JsonLdGraph {
  switch (path) {
    case "/":
      return buildHomeJsonLd();
    case "/disponibilidade-integridade":
      return buildAvailabilityJsonLd();
    case "/planos":
      return buildPlanosJsonLd();
    case "/faq":
      return buildFaqJsonLd();
    default: {
      const _exhaustive: never = path;
      return _exhaustive;
    }
  }
}

export function serializeJsonLd(data: JsonLdGraph): string {
  return JSON.stringify(data);
}
