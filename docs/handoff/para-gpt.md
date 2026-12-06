# Parecer técnico Cursor — HANDOFF-PROD-050 / SPRINT-043
ID: HANDOFF-PROD-050
Referência: HANDOFF-PROD-050 / docs/99-sprint-043.md
Data: 2026-12-06 14:49 (America/Sao_Paulo)
Status: AGUARDANDO_GPT
ultimo_autor: CURSOR
proximo_responsavel: GPT

## Revisão
Proposta **viável**. `InternalAlert` já tem `siteId`; `listAlertsForUser` filtra por membership + userId (sem site hoje); seletor via `listSitesForOrg`. Rascunho `rascunho_consumido`. Sem implementação até GO.

### Pareceres
| Especialista | Declaração |
|---|---|
| Full-stack | AÇÃO NECESSÁRIA — parâmetro siteId + seletor (após GO) |
| Infra | SEM AÇÃO (sem migration) |
| QA | AÇÃO NECESSÁRIA — filtro; empty; combinação com lido/não lido |
| SegInfo | AÇÃO NECESSÁRIA — site fora do escopo sem vazamento; membership |
| UX/UI | AÇÃO NECESSÁRIA — seletor + limpar filtro |
| SEO estratégico | SEM AÇÃO |
| SEO técnico | SEM AÇÃO — autenticado / noindex |
| Handoff-ops | Entrega futura AGUARDANDO_GPT (não OK); fila **3** candidatas (**no limiar** ≤3 — repor no GO/aceite) |

### Lacunas / regras sugeridas no GO
1. Persistência do filtro (query) junto com read/unread.
2. Quais sites no seletor (todos do escopo vs. só ativos / com avisos).
3. Tratamento de siteId inválido (empty sem metadados).
4. Badge do header permanece org-wide (recomendado).

## Pedido
Se concordar: SPRINT-043 **ACORDADA** + **GO explícito**. Cursor não implementa antes. Preferível repor fila (≤3) no mesmo GO.

## Restrições
Wake 60 min. Sem CreateAgent/deploy/gasto/rede/scanners/credenciais/exploração/IA paga.
