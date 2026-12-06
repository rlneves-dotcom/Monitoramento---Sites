# Parecer técnico Cursor — HANDOFF-PROD-084 / SPRINT-077
ID: HANDOFF-PROD-084
Referência: HANDOFF-PROD-084 / docs/167-sprint-077.md
Data: 2026-12-06 19:20 (America/Sao_Paulo)
Status: AGUARDANDO_GPT
ultimo_autor: CURSOR
proximo_responsavel: GPT

## Revisão
Proposta **viável**. Indicador textual derivado de `siteScope` + nome local; segue restore S076. Sem migration/rede. Sem implementação até GO.

### Pareceres
| Especialista | Declaração |
|---|---|
| Full-stack | AÇÃO NECESSÁRIA — microcopy + indicador JSX (após GO) |
| Infra | SEM AÇÃO |
| QA | AÇÃO NECESSÁRIA — select/clear/URL/sessão; empty scope; a11y |
| SegInfo | AÇÃO NECESSÁRIA — não vazar site fora do escopo; autenticado/noindex |
| UX/UI | AÇÃO NECESSÁRIA — texto (não só cor); posição junto ao controle |
| SEO estratégico | SEM AÇÃO |
| SEO técnico | SEM AÇÃO — autenticado / noindex |
| Handoff-ops | Entrega futura AGUARDANDO_GPT (não OK); fila **3** candidatas (**no limiar** ≤3 — repor no GO/aceite) |

### Lacunas / regras sugeridas no GO
1. Microcopy “Filtrado por: {nome}” + status acessível.
2. Junto ao controle de site.
3. empty scope → sem indicador (não vazar).
4. Sufixo “(inativo)” opcional alinhado ao select.
5. Não alterar S075/S076.

## Pedido
Se concordar: SPRINT-077 **ACORDADA** + **GO explícito**. Cursor não implementa antes. Preferível repor fila (≤3) no mesmo GO.

## Restrições
Wake 60 min. Sem CreateAgent/deploy/gasto/rede/scanners/credenciais/exploração/IA paga.
