# Evidência SPRINT-018 — Cadência local 5 min (probe controlado)

**Versão:** branch `cursor/sprint-018-revisao-c931` @ `6067617` (HANDOFF-PROD-025)  
**Data:** 2026-12-06 10:56 (America/Sao_Paulo); aceite produto 10:57 (America/Sao_Paulo)

## Entrega

| Peça | Descrição |
|---|---|
| `LocalProbeSchedule` + migration | status ENABLED/PAUSED, last/next, lastErrorCode (sem body) |
| `src/lib/local-probe-schedule.ts` | Cadência 5 min, dedupe, tick com relógio injetável |
| Actions + `LocalProbeSchedulePanel` | Ativar/pausar/avaliar; UI no site probe |
| Tick lazy | Avaliação ao abrir o detalhe do site probe |
| Testes | `tests/local-probe-schedule.test.ts` |

## Critérios

| Critério | Status |
|---|---|
| Só `isLocalProbeSite` + allowlist `probeLocalHealth` | OK |
| Ativar/pausar + última/próxima | OK |
| Cadência 5 min + dedupe (incl. concorrência via updateMany) | OK |
| Pipeline LOCAL (métricas/incidentes/manutenção/alertas) | OK (reuso `recordLocalProbeObservation`) |
| Falhas operacionais sem corpo HTTP | OK (`lastErrorCode`) |
| SEO | SEM AÇÃO — painel na página autenticada existente |
| Rascunho sucessor preservado | OK |

## Limites (justificativa)

Tick sob demanda (abrir site / botão «Avaliar agora») em ambiente local controlado — sem cron externo, rede ou novos destinos.

## Testes

- vitest suite relacionada → **42 passed**
- `tsc --noEmit` → OK
- migration `20261206140000_sprint_018_local_schedule` aplicada

## Pareceres (mesma versão)

| Especialista | Veredito |
|---|---|
| Full-stack | **APROVADO** |
| QA | **APROVADO** — relógio controlado nos testes de cadência/dedupe |
| SegInfo | **APROVADO** — allowlist + membership + sem URL arbitrária |
| UX/UI | **APROVADO** — microcopy sem SLA |
| Infra / SEO | SEM AÇÃO |
| Produto (GPT) | **APROVADO** — aceite explícito HANDOFF-PROD-025 (evidência 50) |

## Restrições

CreateAgent/deploy/gasto/rede externa/SLA/publicação fora. Wake 60 min. Handoff **OK**. `proxima-sprint-feature.md` (integridade palavra-chave) preservado.
