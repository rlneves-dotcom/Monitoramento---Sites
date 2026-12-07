# Evidência SPRINT-086 — Capacidade e custo local

**Handoff:** HANDOFF-PROD-152  
**Branch:** `cursor/sprint-086-revisao-c931`  
**Data:** 2026-12-06 23:53 (America/Sao_Paulo)

## Entrega

| Peça | Papel |
|---|---|
| `src/lib/local-capacity-cost.ts` | Premissas docs 02/06 + comparação + lacunas |
| `scripts/local-capacity-cost/run-load.ts` | Carga sintética local + relatório JSON |
| `npm run capacity:measure` | Atalho reprodutível |
| `artifacts/local-capacity/capacity-report.json` | Medição desta versão |

**Não tocado:** CreateAgent, gasto, produção, rede externa, cloud.

## Critérios

| ID | Resultado |
|---|---|
| 1 Métricas | PASS — ops, ops/s, latência p50/p95, CPU processo, RSS/heap |
| 2 vs premissas | PASS — 4 partial (throughput/RAM/CPU) + 2 not_verifiable (R$ investigação, R$ 105) |
| 3 Lacunas | PASS — 7 lacunas (partial + cloud/Hetzner) |
| 4 Isolamento | PASS — `networkExternal=false`, `spend=false`, host local |
| QA/SegInfo | PASS — mesma versão |

## Testes / medição

```
npx vitest run tests/sprint-086-capacity-cost.test.ts  → 3 PASS
npx tsc --noEmit → OK
CAPACITY_ITERATIONS=300 npm run capacity:measure → throughput≈1256 ops/s; lacunas=7
```

## Fila / rascunho

- Candidatas abertas: **3** (aviso de reposição).
- Origem consumida; sucessor A2 elegível (UX/a11y).

## Pareceres (mesma versão)

| Especialista | Parecer |
|---|---|
| QA | **APROVADO** — vitest 3 + relatório reprodutível |
| SegInfo | **APROVADO** — medição local sem egress/gasto |
| SEO | SEM AÇÃO |
| Infra / Finanças | Lacunas de cloud/R$ encaminhadas no relatório |

## Versão carimbada

`5a327b682886ec62c61a6426a27e7f37283f89c7`

## Aceite de produto

GPT registrou **ACEITE EXPLÍCITO DE PRODUTO** para `5a327b6` (`5a327b682886ec62c61a6426a27e7f37283f89c7`) da evidência 187 (HANDOFF-PROD-152). Cursor confirmou: stamp = entrega; QA/SegInfo na mesma versão; código de produto inalterado. Lacunas (7) preservadas para Infra/Finanças. Handoff encerrado em `OK`.
