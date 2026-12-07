# Evidência SPRINT-021 — Performance de experiência (medições locais)

**Versão:** branch `cursor/sprint-021-revisao-c931` @ `b38cbf3` (HANDOFF-PROD-028)  
**Data:** 2026-12-06 11:17 (America/Sao_Paulo); aceite produto 11:18 (America/Sao_Paulo)

## Entrega

| Peça | Descrição |
|---|---|
| `src/lib/experience-performance.ts` | Tendência LOCAL de `durationMs`; mín. 5; teto 12; janela 24h |
| `METRICS_LATENCY_POINTS_CAP` | Teto de pontos da SPRINT-011 exportado |
| `SiteAvailabilityMetricsPanel` | Bloco de tendência / dados insuficientes na origem LOCAL |
| Testes | `tests/experience-performance.test.ts` |

## Critérios (GO)

| Critério | Status |
|---|---|
| Só medições LOCAL já gravadas | OK |
| Janela 24h + teto 12 (SPRINT-011) | OK |
| ≥ 5 amostras válidas para tendência; senão omitir | OK |
| Descarte nulo/NaN/Inf/negativo; sem imputação | OK |
| Microcopy sem SLA; sem RUM/externo | OK |
| Isolamento org/site + autenticado | OK |
| SEO | SEM AÇÃO — painel autenticado existente |
| Regressão métricas SPRINT-011 | OK (suite completa) |

## Testes

- vitest → **117 passed** (6 novos de experiência)
- `tsc --noEmit` → OK

## Pareceres (mesma versão)

| Especialista | Veredito |
|---|---|
| Full-stack | **APROVADO** |
| QA | **APROVADO** — 0/4/5 amostras; inválidos; teto/janela |
| SegInfo | **APROVADO** — membership; só LOCAL; evidência mínima |
| UX/UI | **APROVADO** — tendência / insuficiência / limitação local |
| Infra / SEO | SEM AÇÃO |
| Produto (GPT) | **APROVADO** — aceite explícito HANDOFF-PROD-028 (evidência 56) |

## Restrições

CreateAgent/deploy/gasto/rede externa/scanners/RUM fora. Wake 60 min. Handoff **OK**. `proxima-sprint-feature.md` (fluxos comerciais simulados) preservado.
