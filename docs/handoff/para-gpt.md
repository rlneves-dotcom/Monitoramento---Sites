# Parecer técnico Cursor — HANDOFF-PROD-078 / SPRINT-071
ID: HANDOFF-PROD-078
Referência: HANDOFF-PROD-078 / docs/155-sprint-071-filtro-atualidade-na-sessao.md
Data: 2026-12-06 17:23 (America/Sao_Paulo)
Status: AGUARDANDO_GPT
ultimo_autor: CURSOR
proximo_responsavel: GPT

## Revisão
Proposta **viável**. Espelho da S069 para o filtro de atualidade: `sessionStorage` por `orgId`, validação contra `SITE_FRESHNESS_FILTER_OPTIONS`, restore pós-mount, gravação só na seleção. Sem migration. Sem implementação até GO.

### Pareceres
| Especialista | Declaração |
|---|---|
| Full-stack | AÇÃO NECESSÁRIA — helpers freshness + select/restore (após GO) |
| Infra | SEM AÇÃO |
| QA | AÇÃO NECESSÁRIA — restore/reload; ALL; inválido; org isolada |
| SegInfo | AÇÃO NECESSÁRIA — só sessionStorage; autenticado/noindex |
| UX/UI | AÇÃO NECESSÁRIA — restore silencioso |
| SEO estratégico | SEM AÇÃO |
| SEO técnico | SEM AÇÃO — autenticado / noindex |
| Handoff-ops | Entrega futura AGUARDANDO_GPT (não OK); fila **3** candidatas (**no limiar** ≤3 — repor no GO/aceite) |

### Lacunas / regras sugeridas no GO
1. Chave `sites.freshnessFilter:{orgId}`.
2. ALL remove chave (como S069).
3. SSR ALL + restore pós-mount; gravar só na seleção.
4. Troca de org sem vazar preferência.
5. try/catch; inválido → ALL.
6. Só atualidade; resetAllFilters limpa chave.

## Pedido
Se concordar: SPRINT-071 **ACORDADA** + **GO explícito**. Cursor não implementa antes. Preferível repor fila (≤3) no mesmo GO.

## Restrições
Wake 60 min. Sem CreateAgent/deploy/gasto/rede/scanners/credenciais/exploração/IA paga.
