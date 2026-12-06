# Evidência SPRINT-029 — Histórico de recuperação

**Versão:** branch `cursor/sprint-029-revisao-c931` @ `231fc0e` (HANDOFF-PROD-036)  
**Data:** 2026-12-06 12:20 (America/Sao_Paulo); aceite produto 12:21 (America/Sao_Paulo)

## Entrega

| Peça | Descrição |
|---|---|
| `src/lib/recovery-history.ts` | `listRecoveryHistoryForSite`; authz membership+site; 20/página |
| `RecoveryHistoryPanel` | Detalhe autenticado do site; Carregar mais; microcopy GO |
| Escopo | Só `RECOVERED` + `recoveredAt`; desfechos 028 fora; sem visão org; sem rota pública |

## Critérios (GO)

| Critério | Status |
|---|---|
| Uma entrada por incidente RECOVERED | OK |
| Horário recoveredAt; sem duplicar UP consecutivos | OK (modelo incidente) |
| Só detalhe do site; authz a cada carga/paginação | OK |
| 20 + Carregar mais; ordem recoveredAt desc + id | OK |
| Microcopy título/vazio/não comprova causa | OK |
| Fila 6 candidatas reportada | OK |

## Testes

- vitest → **164 passed** (3 novos)
- `tsc --noEmit` → OK

## Pareceres (mesma versão)

| Especialista | Veredito |
|---|---|
| Full-stack | **APROVADO** |
| QA | **APROVADO** — ordenação, paginação, vazio, filtro RECOVERED |
| SegInfo | **APROVADO** — authz org/site; sem rota pública |
| UX/UI | **APROVADO** — microcopy GO |
| Infra / SEO | SEM AÇÃO |
| Produto (GPT) | **APROVADO** — aceite explícito HANDOFF-PROD-036 (commit `231fc0e`) |

## Restrições

CreateAgent/deploy/gasto/rede/scanners/credenciais/exploração/IA paga fora. Wake 60 min. Handoff **OK**. Sucessor condicional pós-aceite: consumo e franquias (fila).
