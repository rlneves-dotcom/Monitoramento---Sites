import type { Metadata } from "next";
import Link from "next/link";
import { JsonLd } from "@/components/JsonLd";
import { PublicChrome } from "@/components/PublicChrome";
import { buildFaqJsonLd } from "@/lib/public-json-ld";
import { FAQ_ITEMS, PRODUCT_NAME } from "@/lib/public-site";

export const metadata: Metadata = {
  title: `FAQ — ${PRODUCT_NAME}`,
  description:
    "Perguntas frequentes sobre o Monitoramento - Sites: disponibilidade, integridade, avisos, planos e contratação nesta etapa de desenvolvimento.",
  robots: { index: false, follow: false },
};

export default function FaqPage() {
  return (
    <PublicChrome>
      <JsonLd data={buildFaqJsonLd()} />
      <article className="public-article">
        <h1>Perguntas frequentes</h1>
        <p className="lead">
          Respostas factuais para esta etapa de desenvolvimento. Sem captura de
          leads externos.
        </p>

        <div className="public-faq">
          {FAQ_ITEMS.map((item, index) => (
            <section
              key={item.question}
              aria-labelledby={`faq-q-${index}`}
              className="public-faq-item"
            >
              <h2 id={`faq-q-${index}`}>{item.question}</h2>
              <p>{item.answer}</p>
            </section>
          ))}
        </div>

        <p>
          <Link href="/planos">Ver planos de referência</Link>
          {" · "}
          <Link href="/login">Acessar área local</Link>
        </p>
      </article>
    </PublicChrome>
  );
}
