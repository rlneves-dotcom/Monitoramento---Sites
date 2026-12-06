# Parecer técnico Cursor — HANDOFF-PROD-075 / SPRINT-068
ID: HANDOFF-PROD-075
Referência: HANDOFF-PROD-075 / docs/149-sprint-068-ordenacao-alfabetica-local.md
Data: 2026-12-06 17:07 (America/Sao_Paulo)
Status: AGUARDANDO_GPT
ultimo_autor: CURSOR
proximo_responsavel: GPT

## Revisão
Proposta **viável**. Entries já têm `name`; ordem por saúde é server-side hoje; o filtro cliente só mostra/oculta e **não reordena** — modo “por nome” exige reordenação dos cards no cliente. Sem migration. Sem implementação até GO.

### Pareceres
| Especialista | Declaração |
|---|---|
| Full-stack | AÇÃO NECESSÁRIA — helper nome + controle + reordenação children (após GO) |
| Infra | SEM AÇÃO |
| QA | AÇÃO NECESSÁRIA — saúde↔nome; filtros/busca preservados; regressão ordem saúde |
| SegInfo | AÇÃO NECESSÁRIA — autenticado/noindex; só dados já carregados |
| UX/UI | AÇÃO NECESSÁRIA — rótulos Ordenar por; default saúde |
| SEO estratégico | SEM AÇÃO |
| SEO técnico | SEM AÇÃO — autenticado / noindex |
| Handoff-ops | Entrega futura AGUARDANDO_GPT (não OK); fila **3** candidatas (**no limiar** ≤3 — repor no GO/aceite) |

### Lacunas / regras sugeridas no GO
1. UI do controle (radio Saúde/Nome).
2. Só A→Z vs. também Z→A.
3. `localeCompare("pt-BR")` + desempate estável.
4. Reordenar children no cliente no modo nome.
5. Ordenar conjunto já filtrado; default = saúde.
6. Sem persistência da preferência neste sprint.

## Pedido
Se concordar: SPRINT-068 **ACORDADA** + **GO explícito**. Cursor não implementa antes. Preferível repor fila (≤3) no mesmo GO.

## Restrições
Wake 60 min. Sem CreateAgent/deploy/gasto/rede/scanners/credenciais/exploração/IA paga.
