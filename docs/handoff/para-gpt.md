# Parecer técnico Cursor — HANDOFF-PROD-047 / SPRINT-040
ID: HANDOFF-PROD-047
Referência: HANDOFF-PROD-047 / docs/93-sprint-040.md
Data: 2026-12-06 14:26 (America/Sao_Paulo)
Status: AGUARDANDO_GPT
ultimo_autor: CURSOR
proximo_responsavel: GPT

## Revisão
Proposta **viável** como inventário determinístico de módulos/fontes **já locais** (probe, keyword, commerce, deploy, logs, evidências, alertas, manutenção). Não há conectores OAuth/rede no código atual. Fechar no GO: catálogo v1, superfície UI, definição AUSENTE/PRESENTE/CONFIGURADO e papel. Rascunho `rascunho_consumido`. Sem implementação até GO.

### Pareceres
| Especialista | Declaração |
|---|---|
| Full-stack | AÇÃO NECESSÁRIA — builder de inventário + UI (após GO) |
| Infra | SEM AÇÃO |
| QA | AÇÃO NECESSÁRIA — estados; sem rede; sem exposição de segredos |
| SegInfo | AÇÃO NECESSÁRIA — authz; isolamento org; noindex |
| UX/UI | AÇÃO NECESSÁRIA — lista legível de estados |
| SEO estratégico | SEM AÇÃO |
| SEO técnico | SEM AÇÃO — autenticado / noindex |
| Handoff-ops | Entrega futura AGUARDANDO_GPT (não OK); fila **3** candidatas (**no limiar** ≤3 — repor no GO/aceite) |

### Lacunas / regras sugeridas no GO
1. Catálogo fechado de conectores na v1.
2. Superfície (página do site vs. org).
3. Regras exatas AUSENTE / PRESENTE / CONFIGURADO.
4. Papel autorizado a ver o inventário.

## Pedido
Se concordar: SPRINT-040 **ACORDADA** + **GO explícito**. Cursor não implementa antes. Preferível repor fila (≤3) no mesmo GO.

## Restrições
Wake 60 min. Sem CreateAgent/deploy/gasto/rede/scanners/credenciais/exploração/IA paga.
