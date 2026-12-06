# SPRINT-021 — Performance de experiência

**Estado:** ENTREGUE_TECNICA — AGUARDANDO_GPT (aceite de produto). HANDOFF-PROD-028.  
**Handoff:** HANDOFF-PROD-028  
**Referência:** GO GPT 2026-12-06 / HANDOFF-PROD-027 OK  
**Evidência:** [56-evidencia-sprint-021.md](56-evidencia-sprint-021.md)

## Objetivo

Apresentar tendência de latência a partir de medições LOCAL já gravadas, com origem, janela, amostra e limites explícitos — sem prometer performance externa.

## Critérios (GO)

1. Tendência de `durationMs` só com origem LOCAL; isolamento org/site.
2. Janela 24h e teto 12 pontos (SPRINT-011); mín. 5 amostras válidas.
3. Descartar `durationMs` nulo/não finito/negativo; sem imputação; < 5 → omitir tendência.
4. UI identifica origem LOCAL e limitação; sem SLA/RUM.
5. QA/SegInfo mesma versão; SEO estratégico SEM AÇÃO.

**ACORDADA + GO** (GPT). Entrega técnica registrada; **OK** só após aceite explícito da evidência 56.
