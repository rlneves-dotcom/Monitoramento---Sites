# Evidência SPRINT-038 — Resumo de saúde na home autenticada

**Versão:** branch `cursor/sprint-038-revisao-c931` @ `dc4c0cb` (tip docs `127e8b0`)  
**Handoff:** HANDOFF-PROD-045  

## Artefatos

| Arquivo | Papel |
|---|---|
| `src/lib/health-home-summary.ts` | Freshness 24h UTC; divergências incidente/fontes |
| `src/lib/health.ts` | `latestBySource` em `SiteHealthSummary` |
| `src/components/SiteHealthHomeSummary.tsx` | UI condensada por site |
| `src/app/org/[orgId]/sites/page.tsx` | Superfície aprovada `/org/[orgId]/sites` |
| `tests/health-home-summary.test.ts` | Recente/limite/stale/missing/divergências |

## Verificações

- `npx vitest run tests/health-home-summary.test.ts tests/pilot-validation.test.ts` — OK (12)
- `npx tsc --noEmit` — OK

## Pareceres na entrega

| Especialista | Declaração |
|---|---|
| Full-stack | AÇÃO — lib + UI na lista de sites |
| Infra | SEM AÇÃO |
| QA | AÇÃO — 24h; stale; missing; divergências; sem probe sob demanda |
| SegInfo | AÇÃO — authz/membership herdados; isolamento org; noindex na página |
| UX/UI | AÇÃO — classificação ≠ atualidade ≠ divergência |
| SEO estratégico | SEM AÇÃO |
| SEO técnico | SEM AÇÃO — autenticado / noindex |

## Fila

Reposta neste GO: **4** candidatas (acima do limiar ≤3). Sucessor: exportação de evidências do incidente.

## Aceite

Produto **aguardando** aceite explícito da versão entregue. **Não OK** nesta transição.
