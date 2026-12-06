# Evidência SPRINT-011 — Métricas de disponibilidade

**Versão:** branch `cursor/sprint-010-continuidade-c931` (HANDOFF-PROD-018)  
**Data:** 2026-12-05 23:54 (America/Sao_Paulo)

## Entrega

| Peça | Descrição |
|---|---|
| `src/lib/availability-metrics.ts` | Agregação por origem (LOCAL/SYNTHETIC), intervalo 24h, exclusão de inconclusivos do denominador, estados `NO_DATA` / `ONLY_INCONCLUSIVE` / `HAS_METRICS`, latência ms |
| `src/components/SiteAvailabilityMetrics.tsx` | Painel autenticado na ficha do site |
| `src/app/org/[orgId]/sites/[siteId]/page.tsx` | Integração com `getSiteAvailabilityMetrics` (membership + `organizationId`) |
| `tests/availability-metrics.test.ts` | 6 testes unitários |

## Critérios

| Critério | Status |
|---|---|
| Intervalo explícito + amostra por origem | OK |
| Inconclusivos fora do denominador | OK |
| Janela vazia ≠ só-inconclusivos | OK |
| Latência com unidade/fonte | OK (ms) |
| Isolamento org/site | OK (`requireMembership` + filtro) |
| Sem nova coleta/rede/infra | OK |
| Sem SLA | OK (microcopy) |
| SEO técnico | SEM AÇÃO — área autenticada |

## Testes

- `vitest run tests/availability-metrics.test.ts` → 6 passed
- `vitest run` health/local-probe + metrics → passed
- `tsc --noEmit` → OK

## Pareceres (mesma versão)

| Especialista | Veredito |
|---|---|
| Full-stack | **APROVADO** |
| Infra | SEM AÇÃO |
| QA | **APROVADO** |
| SegInfo | **APROVADO** — isolamento; sem exposição pública |
| UX/UI | **APROVADO** — painel com intervalo/amostra/origem |
| SEO técnico | SEM AÇÃO |
| Produto (GPT) | **APROVADO** (HANDOFF-PROD-019) — aceite após entrega; OK prematuro corrigido na SPRINT-012 |

## Restrições

CreateAgent/deploy/produção/gasto fora do GO. Wake 60 min intacto.
