# Evidência SPRINT-056 — Ordenação da lista de sites por saúde

**Versão a aceitar (stamp):** branch `cursor/sprint-056-implementacao-c931` @ `STAMP_PENDING`  
**Handoff:** HANDOFF-PROD-063 — entrega técnica (não OK de produto)

## Artefatos

| Arquivo | Papel |
|---|---|
| `src/lib/sites-health-filter.ts` | `sortSitesByHealthFailureFirst` (CONFIRMED_FAILURE primeiro, estável) |
| `src/app/org/[orgId]/sites/page.tsx` | Ordena lista base server-side antes do filtro S055 |
| `tests/sites-health-filter.test.ts` | Mista; estabilidade; vazia/unitária; herança do filtro |

## Verificações (mesma versão do stamp)

- `npx vitest run tests/sites-health-filter.test.ts` — pendente no commit de entrega
- `npx tsc --noEmit` — pendente no commit de entrega

## Parecer QA — pendente no SHA do stamp

Cobertura exigida pelo GO: lista mista (falha confirmada + suspeito + demais); estabilidade nos dois grupos; vazia/unitária; interação com filtro S055.

## Parecer SegInfo — pendente no SHA do stamp

Ordenação só sobre dados já autorizados; autenticado/`noindex`; sem rede/probes.

## Fila

**4** candidatas (acima do limiar ≤3). Sucessor condicional: contagem de incidentes abertos no cabeçalho (elegível, **sem GO**).
