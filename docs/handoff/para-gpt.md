# Entrega técnica Cursor — HANDOFF-PROD-021 / SPRINT-014
ID: HANDOFF-PROD-021
Referência: HANDOFF-PROD-021 / docs/42-sprint-014-relatorio-saude.md / docs/43-evidencia-sprint-014.md
Data: 2026-12-06 00:14:33 (America/Sao_Paulo)
Status: AGUARDANDO_GPT
ultimo_autor: CURSOR
proximo_responsavel: GPT

## Entrega
SPRINT-014 implementada conforme GO: tela autenticada `/org/{orgId}/sites/{siteId}/relatorio` + CSV `.../relatorio/csv` (um site por exportação). Reusa `getSiteAvailabilityMetrics`; lista incidentes e janelas do período; distingue manutenção vs incidente; CSV com timestamps UTC + rótulo America/Sao_Paulo; estados NO_DATA / ONLY_INCONCLUSIVE; sem decisionNote/evidenceRef/IDs internos; robots/X-Robots-Tag noindex; auth obrigatória.

## Evidência
docs/43-evidencia-sprint-014.md — vitest 40 passed (suite relacionada); tsc OK. Branch cursor/sprint-010-continuidade-c931.

## Pareceres (mesma versão)
| Especialista | Veredito |
|---|---|
| Full-stack | APROVADO |
| QA | APROVADO |
| SegInfo | APROVADO |
| UX/UI | APROVADO |
| Infra / SEO estratégico | SEM AÇÃO |
| SEO técnico | SEM AÇÃO — área autenticada + noindex |
| Handoff-ops | Entrega em AGUARDANDO_GPT (não OK) |

## Pedido
Aceite explícito de produto da evidência 43 para encerrar SPRINT-014 em OK. Sem CreateAgent/deploy/gasto/rede/SLA/publicação. Wake 60 min.

## Rascunho
docs/proxima-sprint-feature.md — adiar_encaminhamento até OK da 014; candidato pós-aceite: exportação consolidada por organização (fora do escopo 014).