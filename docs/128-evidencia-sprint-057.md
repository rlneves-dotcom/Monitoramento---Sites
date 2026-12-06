# Evidência SPRINT-057 — Contagem de incidentes abertos no cabeçalho

**Versão a aceitar (stamp):** branch `cursor/sprint-057-implementacao-c931` @ `9ad4b5c`  
**Handoff:** HANDOFF-PROD-064 — entrega técnica (não OK de produto)

## Artefatos

| Arquivo | Papel |
|---|---|
| `src/lib/open-incidents-count.ts` | Count OPEN\|CONFIRMED; OK\|UNAVAILABLE; format/aria |
| `src/components/OrgAppHeader.tsx` | Carrega avisos + incidentes |
| `src/components/AppHeader.tsx` | Badge após avisos; sem link |
| `tests/open-incidents-count.test.ts` | Cap 99+; aria com total exato |

## Verificações (versão `9ad4b5c`)

- `npx vitest run tests/open-incidents-count.test.ts` — OK (**2**)
- `npx tsc --noEmit` — OK

## Parecer QA — APROVADO @ `9ad4b5c`

Format 0/1/99/100→99+; aria com total exato; contrato zero em OK; UNAVAILABLE distinto; badge após avisos sem link; isolamento via `key={organizationId}`.

## Parecer SegInfo — APROVADO @ `9ad4b5c`

`requireMembership` antes do count; falha → UNAVAILABLE (sem vazar); autenticado/`noindex`; sem rede/probes/endpoints novos.

## Fila

**4** candidatas (acima do limiar ≤3). Reposição: destaque de sites sem classificação. Sucessor condicional: busca por nome na lista (elegível, **sem GO**).
