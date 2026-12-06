# Parecer técnico Cursor — HANDOFF-PROD-073 / SPRINT-066
ID: HANDOFF-PROD-073
Referência: HANDOFF-PROD-073 / docs/145-sprint-066-contagem-resultados-visiveis.md
Data: 2026-12-06 16:56 (America/Sao_Paulo)
Status: AGUARDANDO_GPT
ultimo_autor: CURSOR
proximo_responsavel: GPT

## Revisão
Proposta **viável**. `visible.length` já existe no `SitesHealthFilter` (AND saúde/atualidade/busca). Distinguir do resumo S060. Sem migration. Sem implementação até GO.

### Pareceres
| Especialista | Declaração |
|---|---|
| Full-stack | AÇÃO NECESSÁRIA — exibir contagem a partir de `visible` (após GO) |
| Infra | SEM AÇÃO |
| QA | AÇÃO NECESSÁRIA — N / 0; combinação de filtros; não confundir com S060 |
| SegInfo | SEM AÇÃO além de autenticado/noindex |
| UX/UI | AÇÃO NECESSÁRIA — formato, posição, microcopy, aria-live |
| SEO estratégico | SEM AÇÃO |
| SEO técnico | SEM AÇÃO — autenticado / noindex |
| Handoff-ops | Entrega futura AGUARDANDO_GPT (não OK); fila **3** candidatas (**no limiar** ≤3 — repor no GO/aceite) |

### Lacunas / regras sugeridas no GO
1. Formato: `N` vs. `N de M`.
2. Posição na UI.
3. `aria-live`?
4. Lista origem vazia: sem contagem (page empty-state).
5. Microcopy distinta do resumo S060.

## Pedido
Se concordar: SPRINT-066 **ACORDADA** + **GO explícito**. Cursor não implementa antes. Preferível repor fila (≤3) no mesmo GO.

## Restrições
Wake 60 min. Sem CreateAgent/deploy/gasto/rede/scanners/credenciais/exploração/IA paga.
