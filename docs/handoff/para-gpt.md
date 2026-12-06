# Parecer técnico Cursor — HANDOFF-PROD-052 / SPRINT-045
ID: HANDOFF-PROD-052
Referência: HANDOFF-PROD-052 / docs/103-sprint-045-comparacao-saude-sites.md
Data: 2026-12-06 14:59 (America/Sao_Paulo)
Status: AGUARDANDO_GPT
ultimo_autor: CURSOR
proximo_responsavel: GPT

## Revisão
Proposta **viável**. Reusa `getOrgHealthSummaries` + `buildSiteHealthHomeRow` (classificação, atualidade, incidente, divergência, fontes). Lista de sites já mostra resumo por card; falta vista lado a lado. Rascunho `rascunho_consumido`. Sem implementação até GO.

### Pareceres
| Especialista | Declaração |
|---|---|
| Full-stack | AÇÃO NECESSÁRIA — painel/tabela de comparação (após GO) |
| Infra | SEM AÇÃO |
| QA | AÇÃO NECESSÁRIA — <2 sites; indisponível ≠ saúde; troca de org |
| SegInfo | AÇÃO NECESSÁRIA — membership; só org ativa; noindex |
| UX/UI | AÇÃO NECESSÁRIA — layout lado a lado + empty |
| SEO estratégico | SEM AÇÃO |
| SEO técnico | SEM AÇÃO — autenticado / noindex |
| Handoff-ops | Entrega futura AGUARDANDO_GPT (não OK); fila **3** candidatas (**no limiar** ≤3 — repor no GO/aceite) |

### Lacunas / regras sugeridas no GO
1. Superfície (lista vs. painel dedicado).
2. Todos os sites vs. seleção de 2+.
3. Incluir inativos?
4. Ordenação / limite com muitos sites.

## Pedido
Se concordar: SPRINT-045 **ACORDADA** + **GO explícito**. Cursor não implementa antes. Preferível repor fila (≤3) no mesmo GO.

## Restrições
Wake 60 min. Sem CreateAgent/deploy/gasto/rede/scanners/credenciais/exploração/IA paga.
