# SPRINT-020 — Histórico de tarefas agendadas

**Estado:** ENTREGUE_TECNICA — AGUARDANDO_GPT (aceite de produto). HANDOFF-PROD-027.  
**Handoff:** HANDOFF-PROD-027  
**Referência:** GO GPT 2026-12-06 / HANDOFF-PROD-026 OK  
**Evidência:** [54-evidencia-sprint-020.md](54-evidencia-sprint-020.md)

## Objetivo

Registrar localmente sinais sintéticos de execução e atraso da agenda probe local (`LocalProbeSchedule`), exibindo última execução e condição de prazo sem SLA.

## Critérios (GO)

1. Escopo: histórico da agenda probe local; `taskId` = `LocalProbeSchedule.id`.
2. 1º `expectedAt` = ativação + 5 min (`periodMs` = 300000); atraso só se `now`/`observedAt` > `expectedAt` (igualdade no prazo).
3. Exibição: `NO_HISTORY` | `ON_TIME` | `LATE`; ausência/atraso ≠ incidente.
4. Retenção 7 dias; teto 2016 por org+site+tarefa; FIFO; janela nas consultas.
5. Evidência: org, site, taskId, expectedAt, observedAt (vazio se ausente), result, periodMs, reason.
6. Isolamento org/site; autenticado; SEO estratégico SEM AÇÃO.

**ACORDADA + GO** (GPT). Entrega técnica registrada; **OK** só após aceite explícito da evidência 54.
