# Evidência SPRINT-057 — Contagem de incidentes abertos no cabeçalho

**Versão a aceitar (stamp):** branch `cursor/sprint-057-implementacao-c931` @ `STAMP_PENDING`  
**Handoff:** HANDOFF-PROD-064 — entrega técnica (não OK de produto)

## Artefatos

| Arquivo | Papel |
|---|---|
| `src/lib/open-incidents-count.ts` | Count OPEN\|CONFIRMED; OK\|UNAVAILABLE; format/aria |
| `src/components/OrgAppHeader.tsx` | Carrega avisos + incidentes |
| `src/components/AppHeader.tsx` | Badge após avisos; sem link |
| `tests/open-incidents-count.test.ts` | Cap 99+; aria com total exato |

## Verificações

- `npx vitest run tests/open-incidents-count.test.ts` — pendente no commit
- `npx tsc --noEmit` — pendente no commit

## Parecer QA — pendente no SHA do stamp

Zero; positivo; 99/100; UNAVAILABLE; coexistência avisos; a11y; troca de org.

## Parecer SegInfo — pendente no SHA do stamp

Auth + membership; isolamento; sem membership → UNAVAILABLE.

## Fila

**4** candidatas (acima do limiar ≤3). Sucessor condicional: busca por nome na lista (elegível, **sem GO**).
