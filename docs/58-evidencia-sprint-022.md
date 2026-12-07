# Evidência SPRINT-022 — Fluxos comerciais simulados

**Versão:** branch `cursor/sprint-022-revisao-c931` @ `bcf8609` (HANDOFF-PROD-029)  
**Data:** 2026-12-06 11:23 (America/Sao_Paulo); aceite produto 11:24 (America/Sao_Paulo)

## Entrega

| Peça | Descrição |
|---|---|
| Schema + migration | `SyntheticCommerceJourney`, `Step`, `StepResult` |
| `src/lib/synthetic-commerce.ts` | Limites 10/10/80; avaliador puro; rejeição URL/segredo |
| Actions + `SyntheticCommercePanel` | Config + avaliação local; painel autenticado |
| Testes | `tests/synthetic-commerce.test.ts` |

## Critérios (GO)

| Critério | Status |
|---|---|
| ≤ 10 jornadas/site; 1–10 etapas; rótulos 1–80 | OK |
| PASSOU / FALHOU / NAO_AVALIADA + agregação jornada | OK |
| Rejeita URL/credencial/segredo; sem rede | OK |
| Evidência: org+site+journeyId+stepId+expected+observed+result+reason | OK |
| Isolamento org/site | OK |
| UI marca simulação; SEO SEM AÇÃO | OK |

## Testes

- vitest → **122 passed** (5 novos)
- `tsc --noEmit` → OK
- migration `20261206170000_sprint_022_synthetic_commerce` aplicada

## Pareceres (mesma versão)

| Especialista | Veredito |
|---|---|
| Full-stack | **APROVADO** |
| QA | **APROVADO** — limites, agregação, rejeição |
| SegInfo | **APROVADO** — sem rede/credencial; observed rejeitado não persistido |
| UX/UI | **APROVADO** — microcopy de simulação |
| Infra / SEO | SEM AÇÃO |
| Produto (GPT) | **APROVADO** — aceite explícito HANDOFF-PROD-029 (evidência 58) |

## Restrições

CreateAgent/deploy/gasto/rede/scanners/credenciais/transações reais fora. Wake 60 min. Handoff **OK**. Fila vazia → `adiar_encaminhamento` mantido.
