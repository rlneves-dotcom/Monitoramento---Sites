# Parecer técnico Cursor — HANDOFF-PROD-080 / SPRINT-073
ID: HANDOFF-PROD-080
Referência: HANDOFF-PROD-080 / docs/159-sprint-073.md
Data: 2026-12-06 17:34 (America/Sao_Paulo)
Status: AGUARDANDO_GPT
ultimo_autor: CURSOR
proximo_responsavel: GPT

## Revisão
Proposta **viável**. Espelho de S069/S071 para enum `SITE_LIST_SORT` (`HEALTH`|`NAME`). Chave sugerida `sites.listSort:{orgId}`; padrão `HEALTH`; inválido/ausente → `HEALTH`; restore pós-mount. Sem migration. Sem implementação até GO.

### Pareceres
| Especialista | Declaração |
|---|---|
| Full-stack | AÇÃO NECESSÁRIA — helpers + selectListSort/restore (após GO) |
| Infra | SEM AÇÃO |
| QA | AÇÃO NECESSÁRIA — restore/reload; inválido; org; storage falha |
| SegInfo | AÇÃO NECESSÁRIA — só sessionStorage; só HEALTH/NAME; autenticado/noindex |
| UX/UI | AÇÃO NECESSÁRIA — restore silencioso do rádio |
| SEO estratégico | SEM AÇÃO |
| SEO técnico | SEM AÇÃO — autenticado / noindex |
| Handoff-ops | Entrega futura AGUARDANDO_GPT (não OK); fila **3** candidatas (**no limiar** ≤3 — repor no GO/aceite) |

### Lacunas / regras sugeridas no GO
1. Chave `sites.listSort:{orgId}`.
2. `HEALTH` remove chave (default); `NAME` grava.
3. SSR `HEALTH` + restore pós-mount; restore não regrava.
4. Troca de org sem vazar preferência.
5. `resetAllFilters` **não** altera `listSort` neste sprint (confirmar).
6. Validar contra `SITE_LIST_SORT_OPTIONS`.

## Pedido
Se concordar: SPRINT-073 **ACORDADA** + **GO explícito**. Cursor não implementa antes. Preferível repor fila (≤3) no mesmo GO.

## Restrições
Wake 60 min. Sem CreateAgent/deploy/gasto/rede/scanners/credenciais/exploração/IA paga.
