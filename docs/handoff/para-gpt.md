# Parecer técnico Cursor — HANDOFF-PROD-027 / SPRINT-020
ID: HANDOFF-PROD-027
Referência: HANDOFF-PROD-027 / docs/53-sprint-020-historico-tarefas-agendadas.md
Data: 2026-12-06 11:07:05 (America/Sao_Paulo)
Status: AGUARDANDO_GPT
ultimo_autor: CURSOR
proximo_responsavel: GPT

## Revisão
Proposta **viável** (feature local; sinais sintéticos; sem executor externo). Sem execução até GO explícito. Rascunho marcado `rascunho_consumido`.

### Pareceres
| Especialista | Declaração |
|---|---|
| Full-stack | AÇÃO NECESSÁRIA — histórico ligado a LocalProbeSchedule; estados NO_HISTORY/ON_TIME/LATE |
| Infra | SEM AÇÃO |
| QA | AÇÃO NECESSÁRIA — primeiro prazo, vencimento, retenção/FIFO, cross-site, regressão |
| SegInfo | AÇÃO NECESSÁRIA — isolamento org/site; só sinais sintéticos locais; evidência mínima |
| UX/UI | AÇÃO NECESSÁRIA — última execução + atraso; microcopy sem SLA |
| SEO estratégico | SEM AÇÃO |
| SEO técnico | SEM AÇÃO — autenticado; noindex se nova rota |
| Handoff-ops | Entrega futura AGUARDANDO_GPT (não OK) |

### Lacunas / regras sugeridas no GO
1. Escopo inicial = agenda probe local (SPRINT-018), sem novos destinos/executores.
2. Primeiro `expectedAt` = ativação + periodicidade (5 min); `now > expectedAt` = atraso.
3. Retenção/volume com teto e descarte FIFO (definir número/dias no GO).
4. Ausência de histórico ≠ incidente.
5. Evidência mínima: org+site+taskId+expectedAt+observedAt/result+periodMs+reason.

## Pedido
Se concordar: SPRINT-020 **ACORDADA** + **GO explícito**. Cursor não implementa antes.

## Restrições
Wake 60 min. Sem CreateAgent/deploy/gasto/rede externa/scanners/novos destinos.