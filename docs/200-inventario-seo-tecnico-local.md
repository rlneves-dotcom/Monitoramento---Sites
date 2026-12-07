# Inventário SEO técnico local — páginas públicas (SPRINT-090)

**Handoff:** HANDOFF-PROD-156  
**Branch:** `cursor/sprint-090-seo-inventario-c931`  
**Data:** 2026-12-07 00:13 (America/Sao_Paulo)  
**Isolamento:** inspeção local do código/docs; sem rede, publicação, indexação externa, CreateAgent ou gasto.

Classificação de prontidão de descoberta (ambiente **local/dev**):
- **Bloqueada (intencional)** — sinais anti-indexação ativos; adequado ao estágio atual.
- **Base pronta / indexação adiada** — conteúdo e metadados factuais existem; indexação depende de R6.
- **Lacuna** — item de `docs/05` ainda sem implementação local suficiente.

## 1. Controles globais de indexação

| Controle | Observado | Referência |
|---|---|---|
| `src/app/robots.ts` | `Disallow: /` para `*` | Bloqueio amplo em dev |
| `next.config.ts` headers | `X-Robots-Tag: noindex, nofollow` em `/:path*` | Header HTTP global |
| `NOINDEX_HEADER_VALUE` | `noindex, nofollow` | `src/lib/public-site.ts` |
| Domínio canônico | Placeholder `NEXT_PUBLIC_SITE_URL` ou `http://localhost:3000` | `sitemap.ts` — sem domínio definitivo |
| `lang` | `pt-BR` no `<html>` | `src/app/layout.tsx` |

## 2. Sitemap

| Item | Observado | Referência |
|---|---|---|
| Gerador | `src/app/sitemap.ts` | MetadataRoute |
| Entradas | Somente `PUBLIC_PATHS` (4 rotas) | `/`, `/disponibilidade-integridade`, `/planos`, `/faq` |
| Exclusões | Sem `/login`, `/cadastro`, `/organizacao`, `/org/*`, APIs | Comentário no arquivo |
| Host | Local / env — **não** inventa produção | A3 SPRINT-008 |

## 3. Rotas públicas (`PUBLIC_PATHS`)

| Rota | title / description | robots meta | Sitemap | Conteúdo factual | Prontidão descoberta (local) |
|---|---|---|---|---|---|
| `/` | Sim — home produto | `index:false, follow:false` | Sim | Hero + o que existe localmente; banner dev | Bloqueada (intencional); base pronta p/ R6 |
| `/disponibilidade-integridade` | Sim | noindex/nofollow | Sim | Definições disponibilidade vs integridade | Idem |
| `/planos` | Sim | noindex/nofollow | Sim | Até 4 planos de `docs/02` + sob consulta | Idem |
| `/faq` | Sim | noindex/nofollow | Sim | 6 FAQs aprovadas (PROD-010) | Idem |

Fonte comum: `src/lib/public-site.ts` + páginas em `src/app/{page,disponibilidade-integridade,planos,faq}/page.tsx`. Chrome: `PublicChrome` + `DEV_BANNER`.

## 4. Rotas adjacentes (não públicas / fora do sitemap)

| Rota | Sinais | Nota |
|---|---|---|
| `/login`, `/cadastro` | Sem `metadata` próprio; herdam layout; cobertos por robots Disallow + header global | Fora de `PUBLIC_PATHS` |
| `/organizacao`, `/org/*` | Várias páginas com `robots: { index:false, follow:false }`; CSVs com `X-Robots-Tag` | Área autenticada — fora da descoberta |
| `/api/local-health` | `X-Robots-Tag` no response | API local |

## 5. Sinais ausentes ou não verificáveis só pela leitura estática

| Sinal | Status na inspeção |
|---|---|
| JSON-LD / dados estruturados | **Ausente** nas páginas públicas |
| `canonical` absoluto de produção | **Ausente** (sem domínio definitivo) |
| Open Graph / Twitter cards dedicados | **Não observados** além de title/description padrão |
| Search Console / analytics | **Fora de escopo** (exigiria R6 + Renato) |
| Medição de performance pública em runtime | Não reexecutada nesta sprint (há base S008/S021) |

## 6. Lacunas frente a `docs/05` e decisões Renato (R6)

Trecho `docs/05`: páginas públicas úteis, AI/arquitetura, **indexação controlada por ambiente**, metadados, sitemap, **dados estruturados aplicáveis**, performance e medição; áreas privadas autenticadas; **nenhuma publicação sem aprovação**.

| Lacuna vs `docs/05` | Depende de Renato (R6)? |
|---|---|
| Autorizar publicação / DNS / host canônico | **Sim (R6 + R1/R10)** |
| Remover ou afrouxar `Disallow: /` e noindex em ambiente elegível | **Sim (R6)** — hoje bloqueio é correto |
| Nome comercial definitivo nos titles | **Sim (R1)** |
| Dados estruturados (JSON-LD) factuais | Implementação técnica possível em sprint futura; **publicar** exige R6 |
| Medição/analytics de descoberta | **Sim** (integração externa) |
| Conteúdo factual das 4 rotas + sitemap restrito + noindex | **Não** — já disponível localmente (SPRINT-008) |

## 7. Isolamento desta entrega

| Controle | Resultado |
|---|---|
| Alteração funcional de SEO em runtime | Não (só inventário docs) |
| Rede / publish / indexação externa | Não |
| CreateAgent / gasto | Não |
