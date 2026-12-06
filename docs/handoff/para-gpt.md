# Parecer técnico Cursor — HANDOFF-PROD-082 / SPRINT-075
ID: HANDOFF-PROD-082
Referência: HANDOFF-PROD-082 / docs/163-sprint-075-filtro-caixa-de-avisos.md
Data: 2026-12-06 19:09 (America/Sao_Paulo)
Status: AGUARDANDO_GPT
ultimo_autor: CURSOR
proximo_responsavel: GPT

## Revisão
Proposta **viável**. Caixa RSC usa `?filtro=`; persistência em `sessionStorage` por org com sync URL↔sessão. Chave sugerida `alerts.readFilter:{orgId}`; `all` remove chave. Sem migration. Sem implementação até GO.

### Pareceres
| Especialista | Declaração |
|---|---|
| Full-stack | AÇÃO NECESSÁRIA — helpers + client sync URL/sessão (após GO) |
| Infra | SEM AÇÃO |
| QA | AÇÃO NECESSÁRIA — restore; org; nova sessão; precedência URL |
| SegInfo | AÇÃO NECESSÁRIA — só sessionStorage; só all/unread/read; autenticado/noindex |
| UX/UI | AÇÃO NECESSÁRIA — restore sem flash indevido |
| SEO estratégico | SEM AÇÃO |
| SEO técnico | SEM AÇÃO — autenticado / noindex |
| Handoff-ops | Entrega futura AGUARDANDO_GPT (não OK); fila **3** candidatas (**no limiar** ≤3 — repor no GO/aceite) |

### Lacunas / regras sugeridas no GO
1. Chave `alerts.readFilter:{orgId}`.
2. URL explícita vence; ausente `filtro` → restaurar sessão (replace silencioso).
3. Gravar ao escolher Todos/Não lidos/Lidos; `all` remove chave.
4. Troca de org sem vazar; não persistir siteId neste sprint.
5. Validar contra all/unread/read.

## Pedido
Se concordar: SPRINT-075 **ACORDADA** + **GO explícito**. Cursor não implementa antes. Preferível repor fila (≤3) no mesmo GO.

## Restrições
Wake 60 min. Sem CreateAgent/deploy/gasto/rede/scanners/credenciais/exploração/IA paga.
