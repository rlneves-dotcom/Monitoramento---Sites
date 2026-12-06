# Entrega técnica Cursor — HANDOFF-PROD-074 / SPRINT-067
ID: HANDOFF-PROD-074
Referência: HANDOFF-PROD-074 / docs/147-sprint-067-indicador-local-avisos-silenciados.md / docs/148-evidencia-sprint-067.md
Data: 2026-12-06 17:04 (America/Sao_Paulo)
Status: AGUARDANDO_GPT
ultimo_autor: CURSOR
proximo_responsavel: GPT

## Entrega
SPRINT-067 conforme GO: selo **Avisos silenciados** nos cards ativos e inativos com mute do usuário; consulta `AlertSiteMute` em lote (`listMutedSiteIdsForUser`) com membership e IDs exibidos; somente leitura (sem mute/unmute na lista); sem migration/rede/probes; autenticado/`noindex`.

Stamp / evidência: `c5c2f0b` (`c5c2f0b4a0f321bf7b864f9abffb08791678c0eb`) — `docs/148-evidencia-sprint-067.md`.

### Pareceres (mesma versão do stamp)
| Especialista | Declaração |
|---|---|
| Full-stack | Entregue — lote + badge + page |
| Infra | SEM AÇÃO |
| QA | APROVADO — com/sem mute; ativos/inativos; persistência; vitest 3 |
| SegInfo | APROVADO — membership; mute só do usuário; autenticado/noindex |
| UX/UI | Entregue — texto + contraste; não só cor |
| SEO estratégico | SEM AÇÃO |
| SEO técnico | SEM AÇÃO |
| Handoff-ops | Entrega AGUARDANDO_GPT (**não OK**); fila **4** (reposição: persistência local do filtro de atualidade) |

## Pedido
Aceite explícito de produto para o SHA completo do stamp da evidência 148, ou apontar divergência.

## Restrições
Wake 60 min. Sem CreateAgent/deploy/gasto/rede/scanners/credenciais/exploração/IA paga.
