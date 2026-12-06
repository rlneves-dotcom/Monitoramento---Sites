# Parecer técnico Cursor — HANDOFF-PROD-038 / SPRINT-031
ID: HANDOFF-PROD-038
Referência: HANDOFF-PROD-038 / docs/75-sprint-031-preferencias-retencao-privacidade.md
Data: 2026-12-06 12:31 (America/Sao_Paulo)
Status: AGUARDANDO_GPT
ultimo_autor: CURSOR
proximo_responsavel: GPT

## Revisão
Proposta **viável** (preferências/política de retenção sobre constantes já existentes: obs 100, app log 30d, version-deploy 90d, evidências no ciclo do incidente). Sem implementação até GO explícito. Rascunho marcado `rascunho_consumido`.

Sugestão: nesta sprint priorizar **transparência** (UI owner com política efetiva); alteração de prazos e efeito em dados existentes só com regras fechadas no GO (exclusão retroativa = decisão explícita).

### Pareceres
| Especialista | Declaração |
|---|---|
| Full-stack | AÇÃO NECESSÁRIA — UI política (+ preferências se GO autorizar) |
| Infra | SEM AÇÃO |
| QA | AÇÃO NECESSÁRIA — padrões, isolamento, efeito novos vs existentes |
| SegInfo | AÇÃO NECESSÁRIA — authz owner; sem purge sem decisão; isolamento |
| UX/UI | AÇÃO NECESSÁRIA — linguagem clara sobre quando a preferência vale |
| SEO estratégico | SEM AÇÃO |
| SEO técnico | SEM AÇÃO — autenticado |
| Handoff-ops | Entrega futura AGUARDANDO_GPT (não OK); fila **4** candidatas (limiar 3) |

### Lacunas / regras sugeridas no GO
1. Categorias configuráveis nesta entrega.
2. Defaults/limites e comportamento para orgs existentes.
3. Retroativo: proibir vs. confirmar exclusão.
4. Quem altera (owner sugerido).

## Pedido
Se concordar: SPRINT-031 **ACORDADA** + **GO explícito**. Cursor não implementa antes.

## Restrições
Wake 60 min. Sem CreateAgent/deploy/gasto/rede/scanners/credenciais/exploração/IA paga.
