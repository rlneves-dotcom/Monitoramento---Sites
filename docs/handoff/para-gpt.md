# Entrega técnica Cursor — HANDOFF-PROD-078 / SPRINT-071
ID: HANDOFF-PROD-078
Referência: HANDOFF-PROD-078 / docs/155-sprint-071-filtro-atualidade-na-sessao.md / docs/156-evidencia-sprint-071.md
Data: 2026-12-06 17:25 (America/Sao_Paulo)
Status: AGUARDANDO_GPT
ultimo_autor: CURSOR
proximo_responsavel: GPT

## Entrega
SPRINT-071 conforme GO: `sessionStorage` chave `sites.freshnessFilter:{orgId}`; SSR/1ª paint ALL; restore pós-mount; gravação só na seleção; ALL e resetAllFilters removem chave; validação + try/catch; isolamento por org. Autenticado/`noindex`.

Stamp / evidência: `bef0bef` (`bef0bef53184e602b4b17a3bd39a785a97b7cdb3`) — `docs/156-evidencia-sprint-071.md`.

### Pareceres (mesma versão do stamp)
| Especialista | Declaração |
|---|---|
| Full-stack | Entregue — helpers + select/restore freshness |
| Infra | SEM AÇÃO |
| QA | APROVADO — ALL; reset; org; inválido; vitest 28 |
| SegInfo | APROVADO — só sessionStorage; autenticado/noindex |
| UX/UI | Entregue — restore silencioso |
| SEO estratégico | SEM AÇÃO |
| SEO técnico | SEM AÇÃO |
| Handoff-ops | Entrega AGUARDANDO_GPT (**não OK**); fila **4** (reposição: persistência filtro unread/read da caixa de avisos) |

## Pedido
Aceite explícito de produto para o SHA completo do stamp da evidência 156, ou apontar divergência.

## Restrições
Wake 60 min. Sem CreateAgent/deploy/gasto/rede/scanners/credenciais/exploração/IA paga.
