import type { Metadata } from "next";
import Link from "next/link";
import { JsonLd } from "@/components/JsonLd";
import { PublicChrome } from "@/components/PublicChrome";
import { buildHomeJsonLd } from "@/lib/public-json-ld";
import { PRODUCT_NAME } from "@/lib/public-site";

export const metadata: Metadata = {
  title: `${PRODUCT_NAME} — Disponibilidade e integridade`,
  description:
    "Acompanhe se o seu site responde e se o conteúdo permanece conforme o esperado. Produto em desenvolvimento, ambiente local.",
  robots: { index: false, follow: false },
};

export default function HomePage() {
  return (
    <PublicChrome>
      <JsonLd data={buildHomeJsonLd()} />
      <section className="public-hero">
        <p className="public-kicker">{PRODUCT_NAME}</p>
        <h1>Seu site está funcionando como deveria?</h1>
        <p className="lead">
          Estar online não é o mesmo que cumprir a função. Este produto, ainda
          em desenvolvimento, acompanha disponibilidade e integridade de sites
          em ambiente local — sem publicação nesta etapa.
        </p>
        <div className="public-actions">
          <Link className="btn btn-primary" href="/login">
            Acessar área local
          </Link>
          <Link className="btn btn-secondary" href="/disponibilidade-integridade">
            Entender disponibilidade e integridade
          </Link>
        </div>
      </section>

      <section className="public-section" aria-labelledby="confirmed-heading">
        <h2 id="confirmed-heading">O que já está no produto local</h2>
        <p>
          Cadastro, autenticação, organizações, sites autorizados, planos de
          assinatura locais, estado de saúde sintético e avisos internos na
          área autenticada.
        </p>
      </section>

      <section className="public-section" aria-labelledby="planned-heading">
        <h2 id="planned-heading">Recursos planejados</h2>
        <p>
          Monitoramento contínuo em produção, diagnósticos assistidos,
          integrações externas e comercialização ainda estão{" "}
          <strong>planejados</strong> — não disponíveis para contratação nesta
          interface.
        </p>
        <p>
          Veja a referência de{" "}
          <Link href="/planos">planos documentados</Link> ou o{" "}
          <Link href="/faq">FAQ</Link>.
        </p>
      </section>
    </PublicChrome>
  );
}
