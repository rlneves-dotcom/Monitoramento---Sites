# SPRINT-047 — Anotações manuais no incidente

**Estado:** CONCLUÍDA (aceite GPT, HANDOFF-PROD-054 OK @ `9b20fce`).  
**Handoff:** HANDOFF-PROD-054, após OK HANDOFF-PROD-053 / SPRINT-046.  
**Referência:** evidência `108-evidencia-sprint-047.md`.

## Objetivo

Permitir que um usuário autenticado registre e consulte notas de texto no contexto de um incidente, sem rede e sem atribuição automática de causa.

## Escopo entregue

- Membership R/W; append-only ≤500; lista ≤50; painel do incidente; migration.
- Não altera `condition`/causa; fora timeline/CSV/rede.

## Fila ao encerrar

- Candidatas: **4** (acima do limiar ≤3)
- Sucessor condicional: histórico de preferências de avisos (`proxima-sprint-feature.md` / backlog #1, sem GO)
