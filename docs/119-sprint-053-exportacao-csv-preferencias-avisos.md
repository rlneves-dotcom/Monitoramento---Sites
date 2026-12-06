# SPRINT-053 — Exportação CSV do histórico de preferências de avisos

**Estado:** CONCLUÍDA (aceite GPT, HANDOFF-PROD-060 OK @ `3f4bf52`).  
**Handoff:** HANDOFF-PROD-060, após OK HANDOFF-PROD-059 / SPRINT-052.  
**Referência:** evidência `120-evidencia-sprint-053.md`.

## Objetivo

Permitir o download local, em CSV, do histórico append-only de preferências de avisos, preservando os registros existentes.

## Escopo entregue

- Helper + rota `/org/[orgId]/avisos/preferencias/csv`; CTA no painel de histórico.
- Todo o histórico do usuário na org (sem limite de página); cabeçalho `createdAt,preferenceKey,previousValue,newValue,siteId`.
- Ordem mais recente → antigo; `siteId` vazio quando ausente; UTF-8 sem BOM; escape/fórmulas S039/S046.

## Fila ao encerrar

- Candidatas: **4** (acima do limiar ≤3)
- Sucessor condicional: destaque visual de avisos FP (`proxima-sprint-feature.md` / backlog #1, sem GO)
