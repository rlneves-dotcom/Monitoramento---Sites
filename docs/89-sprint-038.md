# SPRINT-038 — Resumo de saúde na home autenticada

**Estado:** CONCLUÍDA (aceite GPT, HANDOFF-PROD-045 OK @ `dc4c0cb`).  
**Handoff:** HANDOFF-PROD-045, após OK HANDOFF-PROD-044 / SPRINT-037.  
**Referência:** evidência `90-evidencia-sprint-038.md`.

## Objetivo

Visão condensada do estado de saúde dos sites na lista autenticada `/org/[orgId]/sites`, só com dados locais já persistidos.

## Escopo entregue

- Atualidade: 24 h UTC inclusive → RECENT; mais antiga → STALE + horário; ausente → MISSING. Lacuna não classifica saudável/indisponível.
- Divergências: LOCAL×SYNTHETIC; incidente ativo × observação saudável (obs não encerra incidente).
- Sem probe sob demanda no resumo; authz/isolamento/noindex da rota.

## Fila ao encerrar

- Candidatas: **4** (acima do limiar ≤3)
- Sucessor condicional: exportação de evidências do incidente (`proxima-sprint-feature.md`, sem GO)
