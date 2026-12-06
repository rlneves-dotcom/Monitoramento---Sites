# SPRINT-039 — Exportação de evidências do incidente

**Estado:** AGUARDANDO_GPT (QA+SegInfo APROVADOS em `59ca164`; aceite de produto pendente). HANDOFF-PROD-046.  
**Handoff:** HANDOFF-PROD-046, após OK HANDOFF-PROD-045 / SPRINT-038.  
**GO:** ACORDADA + GO explícito em `do-gpt.md` (HANDOFF-PROD-046).

## Objetivo

Download local CSV das evidências ativas de um incidente, autenticado, sem rede de saída.

## Escopo do GO (fechado)

- CSV UTF-8; um incidente; só ativas; coluna `isHypothesis`.
- Papel: administrador (`owner`); authz no servidor a cada download; CTA só para quem pode exportar.
- Sanitização na saída: redigir URL/segredo; neutralizar fórmulas; escape CSV; `X-Robots-Tag: noindex`.

## Entrega técnica

Ver `docs/92-evidencia-sprint-039.md`. Branch `cursor/sprint-039-revisao-c931`. Sem OK até aceite explícito.

## Fila

- Candidatas após reposição neste GO: **4** (acima do limiar ≤3)
- Sucessor condicional: inventário de conectores locais
