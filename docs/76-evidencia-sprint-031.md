# Evidência SPRINT-031 — Preferências de retenção e privacidade

**Versão:** branch `cursor/sprint-031-revisao-c931` @ `fe452b0` (HANDOFF-PROD-038)  
**Data:** 2026-12-06 12:33 (America/Sao_Paulo); aceite produto 12:34 (America/Sao_Paulo)

## Entrega

| Peça | Descrição |
|---|---|
| `src/lib/retention-policy.ts` | Política efetiva (100 / 30d / 90d / ciclo incidente); owner-only |
| `/org/[orgId]/retencao` | Tela autenticada somente leitura |
| Fora | Preferências editáveis, alteração de prazos, purge, migration, exclusão retroativa |

## Critérios (GO)

| Critério | Status |
|---|---|
| Observações 100; app logs 30d; version-deploy 90d; evidências ciclo incidente | OK |
| Somente leitura; sem categorias configuráveis | OK |
| Owner-only; authz servidor; isolamento org | OK |
| Distinção quantidade / prazo / ciclo de vida | OK |
| Mesmas regras novas/existentes | OK |

## Testes

- vitest → **169 passed** (2 novos)
- `tsc --noEmit` → OK

## Pareceres (mesma versão)

| Especialista | Veredito |
|---|---|
| Full-stack | **APROVADO** |
| QA | **APROVADO** — quatro regras; microcopy somente leitura |
| SegInfo | **APROVADO** — owner-only; membership; sem purge |
| UX/UI | **APROVADO** — quantidade/prazo/ciclo claros |
| Infra / SEO | SEM AÇÃO |
| Produto (GPT) | **APROVADO** — aceite explícito HANDOFF-PROD-038 (commit `fe452b0`) |

## Restrições

CreateAgent/deploy/gasto/rede/scanners/credenciais/exploração/IA paga fora. Wake 60 min. Handoff **OK**. Sucessor condicional pós-aceite: relatório gerencial (fila). Fila: **4** candidatas (acima do limiar 3).
