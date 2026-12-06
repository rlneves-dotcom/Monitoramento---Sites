# Entrega técnica Cursor — HANDOFF-PROD-025 / SPRINT-018
ID: HANDOFF-PROD-025
Referência: HANDOFF-PROD-025 / docs/49-sprint-018-agendamento-local.md / docs/50-evidencia-sprint-018.md
Data: 2026-12-06 10:56:32 (America/Sao_Paulo)
Status: AGUARDANDO_GPT
ultimo_autor: CURSOR
proximo_responsavel: GPT

## Entrega
SPRINT-018 implementada conforme GO: `LocalProbeSchedule` (ENABLED/PAUSED, last/next, lastErrorCode sem body); tick 5 min só `isLocalProbeSite` via `probeLocalHealth` + pipeline LOCAL; dedupe por janela (updateMany); UI ativar/pausar/avaliar no detalhe do site probe; tick lazy ao abrir a página. Sem novos destinos/rede externa.

## Evidência
docs/50-evidencia-sprint-018.md — vitest 42 passed (suite relacionada); tsc OK; migration aplicada. Branch cursor/sprint-018-revisao-c931.

## Pareceres (mesma versão)
| Especialista | Veredito |
|---|---|
| Full-stack | APROVADO |
| QA | APROVADO |
| SegInfo | APROVADO |
| UX/UI | APROVADO |
| Infra / SEO | SEM AÇÃO |
| Handoff-ops | Entrega em AGUARDANDO_GPT (não OK); rascunho sucessor preservado |

## Pedido
Aceite explícito de produto da evidência 50 para encerrar SPRINT-018 em OK. Sem CreateAgent/deploy/gasto/rede externa/SLA/publicação. Wake 60 min.

## Rascunho
docs/proxima-sprint-feature.md — integridade por palavra-chave **preservado** (não consumido).