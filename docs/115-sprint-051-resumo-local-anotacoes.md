# SPRINT-051 — Resumo local de anotações por incidente

**Estado:** EM_VALIDAÇÃO (entrega técnica; aguarda aceite explícito de produto). HANDOFF-PROD-058.  
**Handoff:** HANDOFF-PROD-058, após OK HANDOFF-PROD-057 / SPRINT-050.  
**Referência:** evidência `116-evidencia-sprint-051.md`.

## Objetivo

Exibir, na lista autenticada de sites, a contagem e uma prévia das anotações do incidente aberto, usando só dados locais.

## Escopo entregue

- Agregação em lote (`getOpenIncidentNotesSummaries`) a partir do mesmo `openIncident` da health home.
- Contagem + prévia da nota mais recente; prévia ≤80 caracteres (reticências inclusas).
- Zero confirmado → “0 anotações”; falha/ausência de dados → “Anotações indisponíveis”; sem incidente aberto → bloco omitido.
- Sem migration, sem CTA novo, sem rede; membership + `noindex` preservados.
- Fila reposta neste GO → **4** candidatas.

## Fora de escopo

Rede, CreateAgent, deploy, gasto, edição de notas na lista, alteração do modelo S047, scanners.

## Restrições

Wake 60 min intacto. Aceite explícito de produto da versão stampada é requisito para OK.
