# SPRINT-046 — Exportação CSV da linha do tempo do incidente

**Estado:** EM_VALIDAÇÃO (entrega sob GO; AGUARDANDO_GPT). HANDOFF-PROD-053.  
**Handoff:** HANDOFF-PROD-053, após OK HANDOFF-PROD-052 / SPRINT-045.  
**Referência:** evidência `106-evidencia-sprint-046.md`.

## Objetivo

Permitir que o usuário exporte, em CSV, a linha do tempo unificada já disponível localmente para o incidente selecionado, sem rede.

## Escopo entregue (GO)

- Membership (mesma autorização da timeline); avisos só do `userId` autenticado.
- Colunas `type,at,origin,summary,statusLabel,id`; `at` ISO-8601 UTC; vazio = só cabeçalho.
- Arquivo `timeline-{8}.csv`; UTF-8 sem BOM; `csvEscapeCell` + neutralização de fórmulas; `noindex`.
- CTA no `IncidentTimelinePanel`; rota `/org/[orgId]/sites/[siteId]/timeline/[incidentId]/csv`.
- Sem migration/rede.

## Fila ao entregar

- Candidatas: **4** (reposta no GO; acima do limiar ≤3)
- Sucessor condicional: anotações manuais no incidente (`proxima-sprint-feature.md` / backlog #1, sem GO)
