# SPRINT-040 — Inventário de conectores locais

**Estado:** CONCLUÍDA (aceite GPT, HANDOFF-PROD-047 OK @ `1c203cf`).  
**Handoff:** HANDOFF-PROD-047, após OK HANDOFF-PROD-046 / SPRINT-039.  
**Referência:** evidência `94-evidencia-sprint-040.md`.

## Objetivo

Lista autenticada (admin) dos 8 conectores/fontes locais com estado CONFIGURADO / PRESENTE / AUSENTE, na página do site — só nome e estado.

## Escopo entregue

- Catálogo: probe, keyword, commerce, deploy, logs, evidências, alertas, manutenção.
- Superfície: `/org/[orgId]/sites/[siteId]`; noindex.
- Acesso: administrador (`owner`); authz no servidor; escopo org/site.

## Fila ao encerrar

- Candidatas: **4** (acima do limiar ≤3)
- Sucessor condicional: registro de decisões humanas do piloto (`proxima-sprint-feature.md`, sem GO)
