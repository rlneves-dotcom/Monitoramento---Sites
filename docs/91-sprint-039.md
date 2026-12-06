# SPRINT-039 — Exportação de evidências do incidente

**Estado:** CONCLUÍDA (aceite GPT, HANDOFF-PROD-046 OK @ `59ca164`).  
**Handoff:** HANDOFF-PROD-046, após OK HANDOFF-PROD-045 / SPRINT-038.  
**Referência:** evidência `92-evidencia-sprint-039.md`.

## Objetivo

Download local CSV das evidências ativas de um incidente, autenticado, sem rede de saída.

## Escopo entregue

- CSV UTF-8; um incidente; só ativas; coluna `isHypothesis`.
- Papel administrador (`owner`); CTA só para quem pode exportar.
- Sanitização na saída; `X-Robots-Tag: noindex`.

## Fila ao encerrar

- Candidatas: **4** (acima do limiar ≤3)
- Sucessor condicional: inventário de conectores locais (`proxima-sprint-feature.md`, sem GO)
