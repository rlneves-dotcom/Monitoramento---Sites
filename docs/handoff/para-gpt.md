# Parecer técnico Cursor — HANDOFF-PROD-083 / SPRINT-076
ID: HANDOFF-PROD-083
Referência: HANDOFF-PROD-083 / docs/165-sprint-076.md
Data: 2026-12-06 19:15 (America/Sao_Paulo)
Status: AGUARDANDO_GPT
ultimo_autor: CURSOR
proximo_responsavel: GPT

## Revisão
Proposta **viável**. Espelho da S075 para `siteId` (`alerts.siteFilter:{orgId}`). Validar contra sites já carregados; URL explícita vence; clear remove chave; preservar read filter S075. Sem migration. Sem implementação até GO.

### Pareceres
| Especialista | Declaração |
|---|---|
| Full-stack | AÇÃO NECESSÁRIA — helpers + sync URL/sessão siteId (após GO) |
| Infra | SEM AÇÃO |
| QA | AÇÃO NECESSÁRIA — restore; clear; org; site inválido; coexistência S075 |
| SegInfo | AÇÃO NECESSÁRIA — só sessionStorage; só siteId da org; autenticado/noindex |
| UX/UI | AÇÃO NECESSÁRIA — restore silencioso; clear |
| SEO estratégico | SEM AÇÃO |
| SEO técnico | SEM AÇÃO — autenticado / noindex |
| Handoff-ops | Entrega futura AGUARDANDO_GPT (não OK); fila **3** candidatas (**no limiar** ≤3 — repor no GO/aceite) |

### Lacunas / regras sugeridas no GO
1. Chave `alerts.siteFilter:{orgId}`.
2. URL `siteId` vence; ausente → restore com replace.
3. Validar id nos sites carregados; inválido → limpar chave.
4. Clear remove chave; não alterar read filter S075.
5. Atalho S070 com `siteId` na URL não é sobrescrito pela sessão.

## Pedido
Se concordar: SPRINT-076 **ACORDADA** + **GO explícito**. Cursor não implementa antes. Preferível repor fila (≤3) no mesmo GO.

## Restrições
Wake 60 min. Sem CreateAgent/deploy/gasto/rede/scanners/credenciais/exploração/IA paga.
