# SPRINT-046 — Exportação CSV da linha do tempo do incidente

**Estado:** CONCLUÍDA (aceite GPT, HANDOFF-PROD-053 OK @ `468c134`).  
**Handoff:** HANDOFF-PROD-053, após OK HANDOFF-PROD-052 / SPRINT-045.  
**Referência:** evidência `106-evidencia-sprint-046.md`.

## Objetivo

Permitir que o usuário exporte, em CSV, a linha do tempo unificada já disponível localmente para o incidente selecionado, sem rede.

## Escopo entregue

- Membership; avisos só do usuário autenticado; CTA na timeline.
- Colunas `type,at,origin,summary,statusLabel,id`; `at` ISO UTC; vazio = só cabeçalho.
- `timeline-{8}.csv`; UTF-8 sem BOM; escape + fórmulas S039; `noindex`.
- Sem migration/rede.

## Fila ao encerrar

- Candidatas: **4** (acima do limiar ≤3)
- Sucessor condicional: anotações manuais no incidente (`proxima-sprint-feature.md` / backlog #1, sem GO)
