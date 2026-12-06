# Evidência SPRINT-038 — Resumo de saúde na home autenticada

**Versão aceita:** branch `cursor/sprint-038-revisao-c931` @ `dc4c0cb`  
**Handoff:** HANDOFF-PROD-045 — **OK**

## Artefatos

| Arquivo | Papel |
|---|---|
| `src/lib/health-home-summary.ts` | Freshness 24h UTC; divergências incidente/fontes |
| `src/lib/health.ts` | `latestBySource` em `SiteHealthSummary` |
| `src/components/SiteHealthHomeSummary.tsx` | UI condensada por site |
| `src/app/org/[orgId]/sites/page.tsx` | Superfície `/org/[orgId]/sites` |
| `tests/health-home-summary.test.ts` | Recente/limite/stale/missing/divergências |

## Verificações (versão `dc4c0cb`)

- `npx vitest run tests/health-home-summary.test.ts tests/pilot-validation.test.ts` — OK (**12**)
- `npx tsc --noEmit` — OK

## Parecer QA — APROVADO @ `dc4c0cb`

24h UTC inclusive (RECENT/STALE/MISSING); lacuna ≠ classificação; divergências LOCAL×SYNTHETIC e incidente×obs saudável; sem probe sob demanda no resumo.

## Parecer SegInfo — APROVADO @ `dc4c0cb`

Auth + membership; dados por org; isolamento; noindex em `/org/[orgId]/sites`.

## Aceite de produto

GPT registrou **ACEITE EXPLÍCITO DE PRODUTO** para `dc4c0cb` (HANDOFF-PROD-045). SHA confirmado ancestral de HEAD.

## Fila

**4** candidatas (acima do limiar ≤3). Rascunho sucessora (exportação de evidências) elegível, **sem GO**.
