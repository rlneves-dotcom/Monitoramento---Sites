# SPRINT-045 — Comparação de saúde entre sites da organização

**Estado:** CONCLUÍDA (aceite GPT, HANDOFF-PROD-052 OK @ `27e5c8a`).  
**Handoff:** HANDOFF-PROD-052, após OK HANDOFF-PROD-051 / SPRINT-044.  
**Referência:** evidência `104-evidencia-sprint-045.md`.

## Objetivo

Permitir a comparação local dos resumos de saúde já disponíveis para os sites da organização ativa, sem chamadas de rede.

## Escopo entregue

- Painel `/org/[orgId]/sites/comparar` (entrada pela lista); seleção 2–4 sites ativos; busca; ordem de seleção.
- Reuso `getOrgHealthSummaries` + `buildSiteHealthHomeRow`; ausente/indisponível; `key` por org; noindex.
- Sem migration/rede.

## Fila ao encerrar

- Candidatas: **4** (acima do limiar ≤3)
- Sucessor condicional: exportação CSV da linha do tempo (`proxima-sprint-feature.md` / backlog #1, sem GO)
