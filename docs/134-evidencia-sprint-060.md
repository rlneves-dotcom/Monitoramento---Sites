# Evidência SPRINT-060 — Contagem de sites por estado de saúde

**Versão a aceitar (stamp):** branch `cursor/sprint-060-implementacao-c931` @ `STAMP_PENDING`  
**Handoff:** HANDOFF-PROD-067 — entrega técnica (não OK de produto)

## Artefatos

| Arquivo | Papel |
|---|---|
| `src/lib/sites-health-filter.ts` | `countSitesByHealthBucket` |
| `src/components/SitesHealthFilter.tsx` | Resumo no topo (lista completa) |
| `tests/sites-health-filter.test.ts` | Buckets; soma; vazia |

## Verificações

- `npx vitest run tests/sites-health-filter.test.ts` — pendente no commit
- `npx tsc --noEmit` — pendente no commit

## Parecer QA — pendente no SHA do stamp

Buckets S055; Sem classificação; zeros; soma; vazia; estável sob filtros.

## Parecer SegInfo — pendente no SHA do stamp

Autenticado/`noindex`; só dados carregados; sem rede.

## Fila

**4** candidatas (acima do limiar ≤3). Sucessor condicional: destaque sem classificação (elegível, **sem GO**).
