import type { Metadata } from "next";
import Link from "next/link";
import { JsonLd } from "@/components/JsonLd";
import { PublicChrome } from "@/components/PublicChrome";
import { buildPlanosJsonLd } from "@/lib/public-json-ld";
import {
  CONSULTATION_NOTE,
  ENTRY_PLANS,
  PRODUCT_NAME,
} from "@/lib/public-site";

export const metadata: Metadata = {
  title: `Planos — ${PRODUCT_NAME}`,
  description:
    "Planos de entrada de referência documentados para o Monitoramento - Sites. Valores conforme a documentação interna; contratação indisponível nesta etapa.",
  robots: { index: false, follow: false },
};

export default function PlansPage() {
  return (
    <PublicChrome>
      <JsonLd data={buildPlanosJsonLd()} />
      <article className="public-article">
        <h1>Planos</h1>
        <p className="lead">
          Opções de entrada documentadas em{" "}
          <code>02-planos-e-financas.md</code>. Esta página é referência local —
          não é loja nem formulário de contratação.
        </p>

        <div className="public-plans" role="list">
          {ENTRY_PLANS.map((plan) => (
            <section
              key={plan.name}
              className="public-plan"
              role="listitem"
              aria-labelledby={`plan-${plan.name}`}
            >
              <h2 id={`plan-${plan.name}`}>{plan.name}</h2>
              <p className="public-plan-price">{plan.priceLabel}</p>
              <ul>
                <li>Sites: {plan.sites}</li>
                <li>Investigações e propostas/mês: {plan.investigations}</li>
                <li>{plan.scope}</li>
              </ul>
            </section>
          ))}
        </div>

        <p className="public-consultation" role="note">
          {CONSULTATION_NOTE}
        </p>

        <p className="muted">
          Limites detalhados de páginas, retenção e alertas por plano ainda
          serão explicitados antes de qualquer venda. Valores não foram
          alterados nesta sprint.
        </p>

        <p>
          <Link href="/login">Acessar área local</Link>
          {" · "}
          <Link href="/faq">FAQ</Link>
        </p>
      </article>
    </PublicChrome>
  );
}
