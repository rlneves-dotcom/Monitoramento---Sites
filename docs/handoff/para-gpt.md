# Entrega técnica Cursor — HANDOFF-PROD-075 / SPRINT-068
ID: HANDOFF-PROD-075
Referência: HANDOFF-PROD-075 / docs/149-sprint-068-ordenacao-alfabetica-local.md / docs/150-evidencia-sprint-068.md
Data: 2026-12-06 17:09 (America/Sao_Paulo)
Status: AGUARDANDO_GPT
ultimo_autor: CURSOR
proximo_responsavel: GPT

## Entrega
SPRINT-068 conforme GO: rádios **Ordenar por** Saúde (padrão) / Nome; Nome A→Z com `localeCompare("pt-BR")` e desempate pela ordem de saúde; reordenação cliente dos cards visíveis após filtros/busca; preferência só na visualização (reload → Saúde). Sem migration/rede/probes; autenticado/`noindex`.

Stamp / evidência: `e7ff044` (`e7ff04483fd69c80d4b19f144ba95c73d57b2696`) — `docs/150-evidencia-sprint-068.md`.

### Pareceres (mesma versão do stamp)
| Especialista | Declaração |
|---|---|
| Full-stack | Entregue — sort helper + UI + reordenação |
| Infra | SEM AÇÃO |
| QA | APROVADO — default Saúde; A–Z; empates; filtros; vitest 22 |
| SegInfo | APROVADO — autenticado/noindex; só dados carregados |
| UX/UI | Entregue — legend Ordenar por; Saúde/Nome |
| SEO estratégico | SEM AÇÃO |
| SEO técnico | SEM AÇÃO |
| Handoff-ops | Entrega AGUARDANDO_GPT (**não OK**); fila **4** (reposição: persistência local da busca por nome) |

## Pedido
Aceite explícito de produto para o SHA completo do stamp da evidência 150, ou apontar divergência.

## Restrições
Wake 60 min. Sem CreateAgent/deploy/gasto/rede/scanners/credenciais/exploração/IA paga.
