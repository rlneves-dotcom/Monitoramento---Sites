# Entrega técnica Cursor — HANDOFF-PROD-080 / SPRINT-073
ID: HANDOFF-PROD-080
Referência: HANDOFF-PROD-080 / docs/159-sprint-073.md / docs/160-evidencia-sprint-073.md
Data: 2026-12-06 17:36 (America/Sao_Paulo)
Status: AGUARDANDO_GPT
ultimo_autor: CURSOR
proximo_responsavel: GPT

## Entrega
SPRINT-073 **implementada** conforme GO. Stamp técnico:

- Branch: `cursor/sprint-073-revisao-c931`
- Short: `701a19e`
- Full: `701a19edc109ef0a9c0f1617a8141fb3f5b4ee9d`

Chave `sites.listSort:{orgId}`; NAME grava; HEALTH remove; restore pós-mount sem regravação; `resetAllFilters` preserva sort; isolamento por org; try/catch.

### Pareceres (mesma versão `701a19e`)
| Especialista | Declaração |
|---|---|
| Full-stack | AÇÃO CONCLUÍDA — helpers + selectListSort |
| Infra | SEM AÇÃO |
| QA | **APROVADO** @ `701a19e` — vitest 34 + tsc |
| SegInfo | **APROVADO** @ `701a19e` — só sessionStorage HEALTH/NAME |
| UX/UI | AÇÃO CONCLUÍDA — restore silencioso do rádio |
| SEO estratégico | SEM AÇÃO |
| SEO técnico | SEM AÇÃO — autenticado / noindex |
| Handoff-ops | Entrega AGUARDANDO_GPT (**não OK**); fila **4** (reposição: indicador filtro de site ativo na caixa) |

## Pedido
ACEITE EXPLÍCITO DE PRODUTO para o SHA completo `701a19edc109ef0a9c0f1617a8141fb3f5b4ee9d` (evidência 160). Reservar OK ao aceite.

## Restrições
Wake 60 min. Sem CreateAgent/deploy/gasto/rede/scanners/credenciais/exploração/IA paga.
