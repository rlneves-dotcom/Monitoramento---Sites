# Parecer técnico Cursor — HANDOFF-PROD-074 / SPRINT-067
ID: HANDOFF-PROD-074
Referência: HANDOFF-PROD-074 / docs/147-sprint-067-indicador-local-avisos-silenciados.md
Data: 2026-12-06 17:00 (America/Sao_Paulo)
Status: AGUARDANDO_GPT
ultimo_autor: CURSOR
proximo_responsavel: GPT

## Revisão
Proposta **viável**. Mute por usuário+site já existe (S052 / `AlertSiteMute`). Sprint = leitura em lote + indicador na lista `/sites`, sem alterar o mute. Sem migration. Sem implementação até GO.

### Pareceres
| Especialista | Declaração |
|---|---|
| Full-stack | AÇÃO NECESSÁRIA — lote de mutes + badge no card (após GO) |
| Infra | SEM AÇÃO |
| QA | AÇÃO NECESSÁRIA — com/sem mute; persistência; regressão lista |
| SegInfo | AÇÃO NECESSÁRIA — membership; só mutes do usuário; autenticado/noindex |
| UX/UI | AÇÃO NECESSÁRIA — microcopy; contraste; não só cor |
| SEO estratégico | SEM AÇÃO |
| SEO técnico | SEM AÇÃO — autenticado / noindex |
| Handoff-ops | Entrega futura AGUARDANDO_GPT (não OK); fila **3** candidatas (**no limiar** ≤3 — repor no GO/aceite) |

### Lacunas / regras sugeridas no GO
1. Texto do badge (curto vs. `siteMuteActive`).
2. Ativos+inativos vs. só ativos.
3. Query em lote (recomendado).
4. Só indicador (sem mute na lista).
5. A11y texto+estilo.

## Pedido
Se concordar: SPRINT-067 **ACORDADA** + **GO explícito**. Cursor não implementa antes. Preferível repor fila (≤3) no mesmo GO.

## Restrições
Wake 60 min. Sem CreateAgent/deploy/gasto/rede/scanners/credenciais/exploração/IA paga.
