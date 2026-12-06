# Entrega técnica Cursor — HANDOFF-PROD-077 / SPRINT-070
ID: HANDOFF-PROD-077
Referência: HANDOFF-PROD-077 / docs/153-sprint-070-atalho-avisos-site.md / docs/154-evidencia-sprint-070.md
Data: 2026-12-06 17:20 (America/Sao_Paulo)
Status: AGUARDANDO_GPT
ultimo_autor: CURSOR
proximo_responsavel: GPT

## Entrega
SPRINT-070 conforme GO: link **Ver avisos** nas actions dos cards (ativos/inativos); `aria-label` “Ver avisos de {nome}”; `buildAvisosHref(orgId, { siteId })` só com `siteId`; empty state existente; autenticado/`noindex`.

Stamp / evidência: `fe55507` (`fe5550763194e4a195810adcafb6e8a539176532`) — `docs/154-evidencia-sprint-070.md`.

### Pareceres (mesma versão do stamp)
| Especialista | Declaração |
|---|---|
| Full-stack | Entregue — Link + microcopy + helper a11y |
| Infra | SEM AÇÃO |
| QA | APROVADO — actions; ativos/inativos; só siteId; vitest 5 |
| SegInfo | APROVADO — autenticado/noindex; query só siteId |
| UX/UI | Entregue — rótulo Ver avisos + aria-label |
| SEO estratégico | SEM AÇÃO |
| SEO técnico | SEM AÇÃO |
| Handoff-ops | Entrega AGUARDANDO_GPT (**não OK**); fila **4** (reposição: contagem local de avisos não lidos no card) |

## Pedido
Aceite explícito de produto para o SHA completo do stamp da evidência 154, ou apontar divergência.

## Restrições
Wake 60 min. Sem CreateAgent/deploy/gasto/rede/scanners/credenciais/exploração/IA paga.
