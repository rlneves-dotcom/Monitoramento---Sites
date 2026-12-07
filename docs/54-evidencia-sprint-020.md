# Evidência SPRINT-020 — Histórico de tarefas agendadas (sinais sintéticos)

**Versão:** branch `cursor/sprint-020-revisao-c931` @ `447faa1` (HANDOFF-PROD-027)  
**Data:** 2026-12-06 11:11 (America/Sao_Paulo); aceite produto 11:12 (America/Sao_Paulo)

## Entrega

| Peça | Descrição |
|---|---|
| Schema + migration | `LocalProbeSchedule.enabledAt`; `LocalScheduleTaskSignal` |
| `src/lib/schedule-task-history.ts` | Avaliador puro; retenção 7d; teto 2016 FIFO; sem incidente |
| Actions + `ScheduleTaskHistoryPanel` | Avaliar histórico; painel no site probe |
| Integração tick | Registro de sinal sintético após observação da agenda |
| Testes | `tests/schedule-task-history.test.ts` |

## Critérios (GO)

| Critério | Status |
|---|---|
| Escopo = agenda probe local (`LocalProbeSchedule`) | OK |
| 1º `expectedAt` = ativação + 5 min; igualdade no prazo | OK |
| `NO_HISTORY` / `ON_TIME` / `LATE` | OK |
| Ausência/atraso ≠ incidente | OK |
| Retenção 7 dias; teto 2016; FIFO | OK |
| Evidência: org+site+taskId+expectedAt+observedAt+result+periodMs+reason | OK |
| Isolamento org/site + autenticado | OK |
| SEO | SEM AÇÃO — painel autenticado existente |

## Testes

- vitest → **111 passed** (suite completa; 9 novos de histórico)
- `tsc --noEmit` → OK
- migration `20261206160000_sprint_020_schedule_history` aplicada

## Pareceres (mesma versão)

| Especialista | Veredito |
|---|---|
| Full-stack | **APROVADO** |
| QA | **APROVADO** — primeiro prazo, igualdade, vencimento, LATE, retenção documentada |
| SegInfo | **APROVADO** — membership; só sintético local; evidência mínima |
| UX/UI | **APROVADO** — microcopy sem SLA |
| Infra / SEO | SEM AÇÃO |
| Produto (GPT) | **APROVADO** — aceite explícito HANDOFF-PROD-027 (evidência 54) |

## Restrições

CreateAgent/deploy/gasto/rede externa/scanners/novos destinos/executores fora. Wake 60 min. Handoff **OK**. `proxima-sprint-feature.md` (performance de experiência) preservado.
