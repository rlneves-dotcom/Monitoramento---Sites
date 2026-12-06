# Evidência SPRINT-059 — Indicador de atualidade na lista de sites

**Versão a aceitar (stamp):** branch `cursor/sprint-059-implementacao-c931` @ `d1b20ad`  
**Handoff:** HANDOFF-PROD-066 — entrega técnica (não OK de produto)

## Artefatos

| Arquivo | Papel |
|---|---|
| `src/lib/health-home-summary.ts` | `freshnessBadgeClass` |
| `src/components/SiteHealthHomeSummary.tsx` | `ObservationFreshnessBadge` |
| `src/app/org/[orgId]/sites/page.tsx` | MISSING sem homeRow |
| `src/app/globals.css` | Estilos RECENT/STALE/MISSING |
| `tests/health-home-summary.test.ts` | Classes distintas; limiar 24h |

## Verificações (versão `d1b20ad`)

- `npx vitest run tests/health-home-summary.test.ts` — OK (**8**)
- `npx tsc --noEmit` — OK

## Parecer QA — APROVADO @ `d1b20ad`

Três estados com classes distintas; MISSING ≠ STALE; limiar 24h preservado nos testes; MISSING em card sem homeRow via `computeObservationFreshness(null)`.

## Parecer SegInfo — APROVADO @ `d1b20ad`

Só `/sites` autenticado/`noindex`; dados locais já carregados; sem rede, probes ou endpoints novos.

## Fila

**4** candidatas (acima do limiar ≤3). Reposição: exportação CSV da lista. Sucessor condicional: contagem por estado no topo (elegível, **sem GO**).
