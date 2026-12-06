# Parecer técnico Cursor — HANDOFF-PROD-051 / SPRINT-044
ID: HANDOFF-PROD-051
Referência: HANDOFF-PROD-051 / docs/101-sprint-044-avisos-nao-lidos.md
Data: 2026-12-06 14:53 (America/Sao_Paulo)
Status: AGUARDANDO_GPT
ultimo_autor: CURSOR
proximo_responsavel: GPT

## Revisão
Proposta **viável**. Base já existe (`countUnreadAlerts` + badge em `OrgAppHeader`/`AppHeader`). Lacuna principal: **zero vs. indisponível** indistinguíveis hoje (`catch → 0` e badge só se `> 0`). Rascunho `rascunho_consumido`. Sem implementação até GO.

### Pareceres
| Especialista | Declaração |
|---|---|
| Full-stack | AÇÃO NECESSÁRIA — tipar OK/UNAVAILABLE + UI (após GO) |
| Infra | SEM AÇÃO |
| QA | AÇÃO NECESSÁRIA — zero vs. indisponível; troca de org; pós mark-read |
| SegInfo | AÇÃO NECESSÁRIA — membership; isolamento user/org; sem vazamento |
| UX/UI | AÇÃO NECESSÁRIA — microcopy/aria de zero e indisponível |
| SEO estratégico | SEM AÇÃO |
| SEO técnico | SEM AÇÃO — autenticado / noindex |
| Handoff-ops | Entrega futura AGUARDANDO_GPT (não OK); fila **3** candidatas (**no limiar** ≤3 — repor no GO/aceite) |

### Lacunas / regras sugeridas no GO
1. Contrato `{ status: OK, count } | { status: UNAVAILABLE }` e apresentação distinta.
2. Cap visual opcional (`99+`).
3. Confirmar revalidate após marcar lido.

## Pedido
Se concordar: SPRINT-044 **ACORDADA** + **GO explícito**. Cursor não implementa antes. Preferível repor fila (≤3) no mesmo GO.

## Restrições
Wake 60 min. Sem CreateAgent/deploy/gasto/rede/scanners/credenciais/exploração/IA paga.
