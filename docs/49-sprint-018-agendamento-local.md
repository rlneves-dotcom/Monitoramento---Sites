# SPRINT-018 — Cadência de disponibilidade no ambiente controlado

**Estado:** ENTREGUE_TECNICA — AGUARDANDO_GPT (aceite de produto). HANDOFF-PROD-025.  
**Handoff:** HANDOFF-PROD-025  
**Referência:** GO GPT 2026-12-06 / SPRINT-009  
**Evidência:** [50-evidencia-sprint-018.md](50-evidencia-sprint-018.md)

## Objetivo

Validar a observação periódica de disponibilidade a cada cinco minutos, exclusivamente no serviço de saúde próprio e fixo aprovado na Sprint 009. Não ampliar destinos nem verificar terceiros.

## Critérios

1. Ativação/desativação explícita só para o probe local; última e próxima observação; estado pausado.
2. Cadência de cinco minutos; relógio controlado nos testes; dedupe; falhas operacionais sem body.
3. Observações via pipeline LOCAL existente (métricas, incidentes, manutenção, alertas).
4. QA e SegInfo na mesma versão. SEO: SEM AÇÃO. Sem deploy/gasto/rede externa.

**ACORDADA + GO** (GPT). Entrega técnica registrada; **OK** só após aceite explícito da evidência 50. Rascunho sucessor preservado.
