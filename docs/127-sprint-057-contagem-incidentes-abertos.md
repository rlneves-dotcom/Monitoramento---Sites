# SPRINT-057 — Contagem de incidentes abertos no cabeçalho autenticado

**Estado:** EM_VALIDAÇÃO → entrega técnica AGUARDANDO_GPT (HANDOFF-PROD-064).  
**Handoff:** HANDOFF-PROD-064, após OK HANDOFF-PROD-063 / SPRINT-056.  
**Referência:** evidência `128-evidencia-sprint-057.md`. GO: OPEN+CONFIRMED; OK|UNAVAILABLE; badge após avisos; sem clique; fila ≥4.

## Objetivo

Exibir no cabeçalho autenticado a contagem de incidentes abertos da organização ativa.

## Escopo entregue

- `countOpenIncidents` — `SiteIncident` com `OPEN|CONFIRMED`, membership; view OK|UNAVAILABLE.
- Badge informativo após avisos (S044), sem link; zero em OK; `99+` com total no aria; UNAVAILABLE ≠ zero.
- `OrgAppHeader` carrega avisos + incidentes em paralelo; `key={organizationId}`.

## Fila ao entregar

- Candidatas: **4** (acima do limiar ≤3) — reposição neste ciclo.
- Sucessor condicional: busca por nome na lista (`proxima-sprint-feature.md` / backlog #1, sem GO).
