# SPRINT-026 — Painel de diagnóstico de funcionamento

**Estado:** CONCLUÍDA (aceite GPT, HANDOFF-PROD-033).  
**Handoff:** HANDOFF-PROD-033  
**Referência:** GO + aceite GPT 2026-12-06 / HANDOFF-PROD-032 OK  
**Evidência:** [66-evidencia-sprint-026.md](66-evidencia-sprint-026.md)

## Objetivo

Reunir, em uma visão autenticada do incidente na página do site, observações, evidências fornecidas e referências existentes de versão/deploy — sem inventar causa raiz.

## Critérios (GO)

1. Painel na página autenticada do site; incidente selecionado no fluxo existente; sem rota dedicada.
2. Seções distintas; ≤20 observações e ≤20 evidências (mais recentes + truncamento).
3. Observações: janela 24h até `startedAt`; sem horário → lacuna; evidências vinculadas ao incidente sem filtro temporal.
4. Versão/deploy só dados existentes; microcopy temporal ≠ causal; lacunas explícitas.
5. AppLogImport fora; QA/SegInfo mesma versão; SEO SEM AÇÃO.

**ACORDADA + GO** e **aceite explícito de produto** (GPT). HANDOFF-PROD-033 → **OK**. Rascunho sucessor preservado (confiança do diagnóstico).
