# Evidência SPRINT-008 — Fundação de descoberta e presença pública

**Versão:** `sprint-008-seo` (branch `cursor/sprint-008-seo-c931`)  
**Data:** 2026-12-05 22:55 (America/Sao_Paulo)  
**Ambiente:** local (Next.js 15.5.29; sem publicação)  
**Handoff:** HANDOFF-PROD-010 (GO local A1–A5; **aceite de produto GPT 2026-12-05 22:57 America/Sao_Paulo**)

## Convivência de rotas

| Rota pública | Conflito? | Nota |
|---|---|---|
| `/` | Substituída | Antes redirecionava login/org; agora marketing local. Pós-login continua em `/organizacao`. |
| `/disponibilidade-integridade` | Não | Nova |
| `/planos` | Não | Distinta de `/org/[orgId]/plano` (área autenticada) |
| `/faq` | Não | Nova |

Autenticação de `/org/*`, `/organizacao`, `/login`, `/cadastro` preservada.

## Critérios A1–A5

| ID | Resultado | Evidência |
|---|---|---|
| A1 | PASS | Quatro páginas PT-BR; hero “Seu site está funcionando como deveria?”; banner “Em desenvolvimento”; FAQ (6) do GO; planos Free/Essential/Uptime/Integrity + “Sob consulta”; CTA `/login` |
| A2 | PASS | `title`/`description`/`robots` por página; H1 único; headings; links internos; sem JSON-LD; `npm run lint` limpo |
| A3 | PASS | `X-Robots-Tag: noindex, nofollow` em `/:path*` (verificado HTTP 200 nas 4 rotas + login); `robots.txt` Disallow `/`; `sitemap.xml` só as 4 URLs públicas (`localhost` placeholder, sem domínio prod); sem canonical definitivo |
| A4 | PASS | Layout responsivo + foco visível existentes; nav por teclado; First Load JS ~106 kB nas estáticas; sem dados de clientes/incidentes/contas no HTML público |
| A5 | PASS | Vitest **58/58** (7 novos em `tests/public-seo.test.ts`); `npm run build` OK; rotas estáticas geradas |

## HTTP (smoke local :3010)

```
/ status=200 x-robots=noindex, nofollow
/disponibilidade-integridade status=200 x-robots=noindex, nofollow
/planos status=200 x-robots=noindex, nofollow
/faq status=200 x-robots=noindex, nofollow
/login status=200 x-robots=noindex, nofollow
robots.txt → User-Agent: * / Disallow: /
sitemap.xml → / , /disponibilidade-integridade , /planos , /faq
```

## Pareceres (mesma versão)

| Especialista | Veredito |
|---|---|
| Full-stack | **APROVADO** — rotas/páginas/CSS |
| SEO técnico | **APROVADO** — metadados, noindex, robots, sitemap |
| UX/UI | **APROVADO** — chrome público, banner, hierarquia |
| QA | **APROVADO** — 58/58 + lint + build + smoke HTTP |
| SegInfo | **APROVADO** — privadas autenticadas; público sem dados sensíveis; noindex local |
| SEO estratégico (GPT) | **APROVADO** — aceite de produto A1–A5 local (do-gpt.md) |
| Infra / Economia / CreateAgent | SEM AÇÃO — sem publish/DNS/analytics/gasto |

## Aceite de produto

**APROVADO** (HANDOFF-PROD-010). Sem ajustes bloqueantes. Marca, domínio, canonical definitivo e liberação de indexação ficam para decisão posterior. Handoff encerrado `OK`.

## Restrições

Sem publicação, deploy, domínio, DNS, Search Console, campanhas, analytics, captura externa, gasto ou CreateAgent. Wake 60 min intacto. Valores de `02-planos-e-financas.md` não alterados.
