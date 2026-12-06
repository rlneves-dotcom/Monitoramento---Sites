# Evidência SPRINT-059 — Indicador de atualidade na lista de sites

**Versão a aceitar (stamp):** branch `cursor/sprint-059-implementacao-c931` @ `STAMP_PENDING`  
**Handoff:** HANDOFF-PROD-066 — entrega técnica (não OK de produto)

## Artefatos

| Arquivo | Papel |
|---|---|
| `src/lib/health-home-summary.ts` | `freshnessBadgeClass` |
| `src/components/SiteHealthHomeSummary.tsx` | `ObservationFreshnessBadge` |
| `src/app/org/[orgId]/sites/page.tsx` | MISSING sem homeRow |
| `src/app/globals.css` | Estilos RECENT/STALE/MISSING |
| `tests/health-home-summary.test.ts` | Classes distintas; limiar 24h |

## Verificações

- `npx vitest run tests/health-home-summary.test.ts` — pendente no commit
- `npx tsc --noEmit` — pendente no commit

## Parecer QA — pendente no SHA do stamp

Três estados; MISSING≠STALE; MISSING sem homeRow; limiar 24h.

## Parecer SegInfo — pendente no SHA do stamp

Autenticado/`noindex`; só dados locais; sem rede/probes.

## Fila

**4** candidatas (acima do limiar ≤3). Sucessor condicional: contagem por estado no topo (elegível, **sem GO**).
