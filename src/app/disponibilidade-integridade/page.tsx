import type { Metadata } from "next";
import Link from "next/link";
import { JsonLd } from "@/components/JsonLd";
import { PublicChrome } from "@/components/PublicChrome";
import { buildAvailabilityJsonLd } from "@/lib/public-json-ld";
import { PRODUCT_NAME } from "@/lib/public-site";

export const metadata: Metadata = {
  title: `Disponibilidade e integridade — ${PRODUCT_NAME}`,
  description:
    "Diferença entre disponibilidade (o site responde) e integridade (a resposta está conforme o esperado). Conteúdo factual, produto em desenvolvimento.",
  robots: { index: false, follow: false },
};

export default function AvailabilityIntegrityPage() {
  return (
    <PublicChrome>
      <JsonLd data={buildAvailabilityJsonLd()} />
      <article className="public-article">
        <h1>Disponibilidade e integridade</h1>
        <p className="lead">
          Dois conceitos distintos ajudam a responder se o site está
          funcionando como deveria.
        </p>

        <section aria-labelledby="disp-heading">
          <h2 id="disp-heading">Disponibilidade</h2>
          <p>
            É a capacidade de o site responder quando alguém tenta acessá-lo.
            Em termos práticos: a verificação obtém uma resposta HTTP utilizável
            no momento da checagem.
          </p>
        </section>

        <section aria-labelledby="int-heading">
          <h2 id="int-heading">Integridade</h2>
          <p>
            É a conformidade da resposta ou do conteúdo com critérios esperados
            para a verificação — por exemplo, página esperada, ausência de erro
            visível relevante ou conteúdo coerente com o que foi autorizado a
            observar.
          </p>
        </section>

        <section aria-labelledby="diff-heading">
          <h2 id="diff-heading">Por que a distinção importa</h2>
          <p>
            Um site pode estar disponível e ainda assim deixar de cumprir a
            função (conteúdo quebrado, página em branco, erro funcional). O
            acompanhamento conjunto evita tratar “online” como sinônimo de
            “ok”.
          </p>
          <p>
            Recursos de monitoramento contínuo em produção permanecem{" "}
            <strong>planejados</strong>. Nesta etapa, a área autenticada usa
            dados locais e sintéticos onde aplicável.
          </p>
        </section>

        <p>
          <Link href="/login">Acessar área local</Link>
          {" · "}
          <Link href="/faq">FAQ</Link>
        </p>
      </article>
    </PublicChrome>
  );
}
