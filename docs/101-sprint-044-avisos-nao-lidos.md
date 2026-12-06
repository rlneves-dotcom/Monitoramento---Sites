# SPRINT-044 — Resumo de avisos não lidos no cabeçalho autenticado

**Estado:** CONCLUÍDA (aceite GPT, HANDOFF-PROD-051 OK @ `37c0bc4`).  
**Handoff:** HANDOFF-PROD-051, após OK HANDOFF-PROD-050 / SPRINT-043.  
**Referência:** evidência `102-evidencia-sprint-044.md`.

## Objetivo

Exibir no cabeçalho autenticado da organização a contagem local de avisos não lidos pelo usuário na organização ativa. Sem push externo.

## Escopo entregue

- Contrato `{ status: OK, count } | { status: UNAVAILABLE }`.
- Badge positivo / zero / indisponível com aria; cap visual 99+.
- Isolamento por org (`key`); revalidate layout após mark-read.
- Sem migration.

## Fila ao encerrar

- Candidatas: **4** (acima do limiar ≤3)
- Sucessor condicional: comparação de saúde entre sites (`proxima-sprint-feature.md` / backlog #1, sem GO)
