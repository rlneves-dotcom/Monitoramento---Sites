# Evidência SPRINT-014 — Relatório de saúde e histórico exportável

**Versão:** branch `cursor/sprint-014-relatorio-saude-c931` @ `667a675` (HANDOFF-PROD-021; base continuidade)  
**Data:** 2026-12-06 00:14 (America/Sao_Paulo); aceite produto 00:15 (America/Sao_Paulo)

## Entrega

| Peça | Descrição |
|---|---|
| `src/lib/health-report.ts` | Relatório por site/período; CSV server-side; microcopy sem SLA |
| `src/app/org/[orgId]/sites/[siteId]/relatorio/page.tsx` | Tela autenticada; `robots: noindex`; métricas + incidentes + manutenções |
| `src/app/org/[orgId]/sites/[siteId]/relatorio/csv/route.ts` | GET CSV autenticado; `X-Robots-Tag: noindex`; mesmo recorte da tela |
| Link no detalhe do site | Atalho «Relatório» |
| Testes | `tests/health-report.test.ts` |

## Critérios

| Critério | Status |
|---|---|
| Visão por site/período com origem, intervalo e America/Sao_Paulo | OK |
| Métricas via `getSiteAvailabilityMetrics` (denominadores preservados) | OK |
| Distinção incidente × manutenção na UI e no CSV | OK |
| CSV coerente; sem decisionNote/evidenceRef/IDs internos | OK |
| NO_DATA / ONLY_INCONCLUSIVE explícitos | OK |
| Um site por exportação; org-wide fora | OK |
| Isolamento membership org/site | OK (requireMembership + site da org) |
| Sem rota pública/indexável | OK (`robots` + `X-Robots-Tag` + auth) |
| SEO estratégico | SEM AÇÃO |
| SEO técnico | SEM AÇÃO (área autenticada confirmada) |

## Testes

- vitest `health-report` + `availability-metrics` + `maintenance` + `health-synthetic` + `local-probe` + `public-seo` → **40 passed**
- `tsc --noEmit` → OK

## Pareceres (mesma versão)

| Especialista | Veredito |
|---|---|
| Full-stack | **APROVADO** |
| QA | **APROVADO** — coerência UI↔CSV; vazio; ONLY_INCONCLUSIVE; manutenção vs incidente |
| SegInfo | **APROVADO** — membership; CSV minimizado; sem rota pública |
| UX/UI | **APROVADO** — microcopy sem SLA; estados vazios |
| Infra / SEO estratégico | SEM AÇÃO |
| SEO técnico | SEM AÇÃO — confirmado autenticação + noindex |
| Produto (GPT) | **APROVADO** — aceite explícito HANDOFF-PROD-021 (evidência 43) |

## Restrições

CreateAgent/deploy/gasto/rede/SLA/publicação fora. Wake 60 min. Handoff **OK**.
