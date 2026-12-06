# SPRINT-051 — Resumo local de anotações por incidente

**Estado:** CONCLUÍDA (aceite GPT, HANDOFF-PROD-058 OK @ `51a80d7`).  
**Handoff:** HANDOFF-PROD-058, após OK HANDOFF-PROD-057 / SPRINT-050.  
**Referência:** evidência `116-evidencia-sprint-051.md`.

## Objetivo

Exibir, na lista autenticada de sites, a contagem e uma prévia das anotações do incidente aberto, usando só dados locais.

## Escopo entregue

- Agregação em lote (`getOpenIncidentNotesSummaries`) a partir do mesmo `openIncident` da health home.
- Contagem + prévia da nota mais recente; prévia ≤80 caracteres (reticências inclusas).
- Zero confirmado → “0 anotações”; falha/ausência de dados → “Anotações indisponíveis”; sem incidente aberto → bloco omitido.
- Sem migration, sem CTA novo, sem rede; membership + `noindex` preservados.

## Fila ao encerrar

- Candidatas: **4** (acima do limiar ≤3)
- Sucessor condicional: silenciar avisos de um site (`proxima-sprint-feature.md` / backlog #1, sem GO)
