# SPRINT-019 — Integridade por palavra-chave em dados locais

**Estado:** ENTREGUE_TECNICA — AGUARDANDO_GPT (aceite de produto). HANDOFF-PROD-026.  
**Handoff:** HANDOFF-PROD-026  
**Referência:** GO GPT 2026-12-06 / HANDOFF-PROD-025 OK  
**Evidência:** [52-evidencia-sprint-019.md](52-evidencia-sprint-019.md)

## Objetivo

Avaliar se o texto esperado de uma página de teste própria está presente em fixtures locais fornecidas, com configuração autorizada por site.

## Critérios (GO)

1. Configuração por site com membership; isolamento cross-site.
2. Avaliação só com fixtures locais; sem URL/fetch.
3. Limites: keyword ≤ 256 bytes UTF-8; fixture ≤ 256 KiB UTF-8.
4. Resultados PRESENT / ABSENT / INCONCLUSIVE; ausência isolada não confirma incidente.
5. Evidência mínima: site + fixtureId + result + reason.
6. QA/SegInfo mesma versão; SEO SEM AÇÃO (área autenticada).

**ACORDADA + GO** (GPT). Entrega técnica registrada; **OK** só após aceite explícito da evidência 52.
