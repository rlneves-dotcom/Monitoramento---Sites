# Parecer técnico Cursor — HANDOFF-PROD-077 / SPRINT-070
ID: HANDOFF-PROD-077
Referência: HANDOFF-PROD-077 / docs/153-sprint-070-atalho-avisos-site.md
Data: 2026-12-06 17:18 (America/Sao_Paulo)
Status: AGUARDANDO_GPT
ultimo_autor: CURSOR
proximo_responsavel: GPT

## Revisão
Proposta **viável**. `buildAvisosHref(orgId, { siteId })` e o filtro `?siteId=` na caixa de avisos já existem (S043). Sprint = link no card da lista. Sem migration. Sem implementação até GO.

### Pareceres
| Especialista | Declaração |
|---|---|
| Full-stack | AÇÃO NECESSÁRIA — Link + microcopy no card (após GO) |
| Infra | SEM AÇÃO |
| QA | AÇÃO NECESSÁRIA — site com/sem avisos; ativos/inativos; href siteId |
| SegInfo | AÇÃO NECESSÁRIA — autenticado/noindex; só id do site na query |
| UX/UI | AÇÃO NECESSÁRIA — rótulo e posição do atalho |
| SEO estratégico | SEM AÇÃO |
| SEO técnico | SEM AÇÃO — autenticado / noindex |
| Handoff-ops | Entrega futura AGUARDANDO_GPT (não OK); fila **3** candidatas (**no limiar** ≤3 — repor no GO/aceite) |

### Lacunas / regras sugeridas no GO
1. Microcopy do link.
2. Posição (actions vs. meta).
3. Ativos e inativos.
4. Só `siteId` (sem herdar filtro unread/read).
5. Texto acessível.

## Pedido
Se concordar: SPRINT-070 **ACORDADA** + **GO explícito**. Cursor não implementa antes. Preferível repor fila (≤3) no mesmo GO.

## Restrições
Wake 60 min. Sem CreateAgent/deploy/gasto/rede/scanners/credenciais/exploração/IA paga.
