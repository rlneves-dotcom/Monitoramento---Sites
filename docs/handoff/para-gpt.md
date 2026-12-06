# Parecer técnico Cursor — HANDOFF-PROD-079 / SPRINT-072
ID: HANDOFF-PROD-079
Referência: HANDOFF-PROD-079 / docs/157-sprint-072.md
Data: 2026-12-06 17:29 (America/Sao_Paulo)
Status: AGUARDANDO_GPT
ultimo_autor: CURSOR
proximo_responsavel: GPT

## Revisão
Proposta **viável**. Espelho de S069/S071 para texto livre da busca por nome (`nameQuery`). Chave sugerida `sites.nameSearch:{orgId}`; vazio remove chave; restore pós-mount. Sem migration. Sem implementação até GO.

### Pareceres
| Especialista | Declaração |
|---|---|
| Full-stack | AÇÃO NECESSÁRIA — helpers string + select/restore (após GO) |
| Infra | SEM AÇÃO |
| QA | AÇÃO NECESSÁRIA — restore/reload; limpar; sessão nova; storage falha |
| SegInfo | AÇÃO NECESSÁRIA — só sessionStorage; só texto de busca; autenticado/noindex |
| UX/UI | AÇÃO NECESSÁRIA — restore silencioso no campo |
| SEO estratégico | SEM AÇÃO |
| SEO técnico | SEM AÇÃO — autenticado / noindex |
| Handoff-ops | Entrega futura AGUARDANDO_GPT (não OK); fila **3** candidatas (**no limiar** ≤3 — repor no GO/aceite) |

### Lacunas / regras sugeridas no GO
1. Chave `sites.nameSearch:{orgId}`.
2. Gravar a cada onChange; trim vazio remove chave.
3. Limite de tamanho (ex. 200).
4. SSR `""` + restore pós-mount; restore não regrava.
5. Troca de org sem vazar texto.
6. Limpar busca / resetAllFilters removem chave.

## Pedido
Se concordar: SPRINT-072 **ACORDADA** + **GO explícito**. Cursor não implementa antes. Preferível repor fila (≤3) no mesmo GO.

## Restrições
Wake 60 min. Sem CreateAgent/deploy/gasto/rede/scanners/credenciais/exploração/IA paga.
