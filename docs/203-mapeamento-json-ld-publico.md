# Mapeamento JSON-LD factual — rotas públicas (SPRINT-091)

**Status:** DOCUMENTAÇÃO LOCAL — implementação em código **condicionada a GO** (critério 3 da proposta).  
**Handoff:** HANDOFF-PROD-157 · **Data:** 2026-12-07 00:16 (America/Sao_Paulo)  
**Isolamento:** só `docs/`; sem rede, publicação, CreateAgent, gasto ou alteração de noindex/Disallow.

Referências de conteúdo: `src/lib/public-site.ts`, páginas em `PUBLIC_PATHS`, inventário `docs/200`.

## Princípios

1. Só fatos já visíveis no HTML público local (sem inventar avaliações, preços não documentados, disponibilidade comercial).
2. `@context`: `https://schema.org`.
3. URLs: relativas ao host local / placeholder — **sem domínio de produção**.
4. Preservar `robots` noindex + `Disallow: /` + `X-Robots-Tag` até R6.

## 1. Cobertura de `PUBLIC_PATHS`

| Rota | Tipo(s) schema.org propostos | Marcação aplicável? | Justificativa |
|---|---|---|---|
| `/` | `WebSite` + `SoftwareApplication` (ou `WebApplication`) | Sim | Home descreve o produto e CTA local |
| `/disponibilidade-integridade` | `WebPage` + `AboutPage` (ou só `WebPage`) | Sim | Página educativa factual |
| `/planos` | `WebPage` + `ItemList` de `Offer` (preços de referência) | Sim | Planos de `docs/02` já renderizados; “sob consulta” explícito |
| `/faq` | `FAQPage` | Sim | Perguntas/respostas já em `FAQ_ITEMS` |

Nenhuma rota de `PUBLIC_PATHS` fica sem proposta de marcação aplicável.

## 2. Campos por rota (origem no conteúdo local)

### `/` — WebSite + SoftwareApplication

| Campo | Valor factual (local) | Origem |
|---|---|---|
| `name` | `Monitoramento - Sites` (`PRODUCT_NAME`) | `public-site.ts` |
| `description` | Texto da meta description / lead (produto em desenvolvimento, ambiente local) | `page.tsx` metadata |
| `inLanguage` | `pt-BR` | `layout.tsx` |
| `applicationCategory` | `BusinessApplication` (hipótese alinhada ao SaaS) | Conteúdo “acompanha disponibilidade e integridade” |
| `operatingSystem` | `Web` | Aplicação web local |
| `offers` | **Omitir** na home ou `availability: https://schema.org/OfflineOnly` / “não disponível” | Contratação indisponível nesta etapa |

### `/disponibilidade-integridade` — WebPage

| Campo | Valor | Origem |
|---|---|---|
| `name` | Título da página | `page.tsx` |
| `description` | Meta description | metadata |
| `isPartOf` | WebSite `PRODUCT_NAME` | Consistência com home |
| `about` | Conceitos disponibilidade e integridade | Seções H2 da página |

### `/planos` — WebPage + ItemList/Offer

| Campo | Valor | Origem |
|---|---|---|
| `ItemList` | Free, Essential, Uptime, Integrity | `ENTRY_PLANS` |
| `Offer.name` / `price` / `priceCurrency` | Ex.: Essential / `9.90` / `BRL` | `ENTRY_PLANS` + `docs/02` |
| `Offer.description` | `scope` do plano | `ENTRY_PLANS` |
| Nota | Incluir texto de que contratação **não** está disponível; Enterprise “Sob consulta” fora da lista ou como `Offer` sem preço | `CONSULTATION_NOTE` |

### `/faq` — FAQPage

| Campo | Valor | Origem |
|---|---|---|
| `mainEntity[]` | `Question` / `acceptedAnswer` | `FAQ_ITEMS` (6 itens) |

## 3. Rotas fora de `PUBLIC_PATHS`

| Rota | Marcação pública? | Motivo |
|---|---|---|
| `/login`, `/cadastro` | Não nesta sprint | Fora da lista pública; área de autenticação |
| `/organizacao`, `/org/*` | Não | Autenticadas / noindex; fora da descoberta |

## 4. Validação prevista **se** houver GO de implementação

1. Script/teste local extrai `<script type="application/ld+json">` e faz `JSON.parse`.
2. Diff documental: campos ≤ fatos de `public-site.ts` / páginas.
3. Confirmar inalterados: `robots.ts` Disallow, `next.config.ts` X-Robots-Tag, `metadata.robots` noindex.
4. Sem rede, publish ou Search Console.

## 5. Gate / próximo passo

Implementação do JSON-LD no código = **sucessor A2** (não executada neste handoff sem GO de código).
