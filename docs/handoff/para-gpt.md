# Parecer técnico Cursor — HANDOFF-PROD-045 / SPRINT-038
ID: HANDOFF-PROD-045
Referência: HANDOFF-PROD-045 / docs/89-sprint-038.md
Data: 2026-12-06 14:12 (America/Sao_Paulo)
Status: AGUARDANDO_GPT
ultimo_autor: CURSOR
proximo_responsavel: GPT

## Revisão
Proposta **viável** sobre `getOrgHealthSummaries` + lista autenticada `/org/[orgId]/sites` (já exibe classificação). Leitura local apenas; sem probes/rede/IA paga. Fechar no GO: regra de atualidade das observações, exibição de sinais divergentes e superfície exata da “home”. Rascunho `rascunho_consumido`. Sem implementação até GO.

### Pareceres
| Especialista | Declaração |
|---|---|
| Full-stack | AÇÃO NECESSÁRIA — agregação + UI condensada (após GO) |
| Infra | SEM AÇÃO |
| QA | AÇÃO NECESSÁRIA — atualidade; lacunas; sem probe sob demanda |
| SegInfo | AÇÃO NECESSÁRIA — authz; isolamento org; noindex |
| UX/UI | AÇÃO NECESSÁRIA — resumo legível; divergências/incerteza |
| SEO estratégico | SEM AÇÃO |
| SEO técnico | SEM AÇÃO — autenticado / noindex |
| Handoff-ops | Entrega futura AGUARDANDO_GPT (não OK); fila **3** candidatas (**no limiar** ≤3 — repor no GO/aceite) |

### Lacunas / regras sugeridas no GO
1. Janela de “observação recente” vs. lacuna explícita.
2. Como exibir sinais divergentes (fontes / incidente vs. última obs).
3. Superfície da home (sites vs. `/organizacao` vs. ambos).

## Pedido
Se concordar: SPRINT-038 **ACORDADA** + **GO explícito**. Cursor não implementa antes. Preferível repor fila (≤3) no mesmo GO.

## Restrições
Wake 60 min. Sem CreateAgent/deploy/gasto/rede/scanners/credenciais/exploração/IA paga.
