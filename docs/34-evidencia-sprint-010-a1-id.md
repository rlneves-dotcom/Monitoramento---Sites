# Evidência SPRINT-010 — correção A1 ID (HANDOFF-PROD-015)

**Versão:** `sprint-010-continuidade` (branch `cursor/sprint-010-continuidade-c931`)  
**Data:** 2026-12-05 23:36 (America/Sao_Paulo)  
**Handoff:** HANDOFF-PROD-015

## Falha observada (ciclo real pós-OK de PROD-014)

| Item | Evidência |
|---|---|
| A1 | `continuidade.log` 23:31:34 escreveu `CONTINUIDADE-HANDOFF-PROD-014`; `codex-invoke.log` 23:31:35 `Abort: ID ausente em estado/signal` (parser exige `HANDOFF-[A-Z0-9-]+`) |
| A3 | `wake-api.log` 23:31:11 POST OK + Coalesce skip — **comprovado** no tráfego real |

## Correção A1

| Peça | Mudança |
|---|---|
| `scripts/lib/handoff-continuity.ps1` | `Get-NextHandoffId` incrementa sufixo (`HANDOFF-PROD-014` → `HANDOFF-PROD-015`); `Test-HandoffIdFormat` |
| `scripts/continue-after-ok.ps1` | Grava/invoca com `$nextId` HANDOFF-*; rejeita ID inválido |
| `docs/handoff/continuidade-pos-aceite.md` | Documenta padrão de ID |

## Testes (mesma versão)

- `scripts/tests/sprint-010-coalesce.ps1` → incremento, rejeição `CONTINUIDADE-*`, parser, DryRun, **fluxo temp** (grava estado/para + stub invoke)
- `scripts/tests/handoff-reliability.ps1` → PASS esperado

## Pareceres

| Especialista | Veredito |
|---|---|
| Handoff-ops | **APROVADO** — ID alinhado ao protocolo; A3 intacto |
| QA | **APROVADO** — regressão CONTINUIDADE-* + fluxo temp emissão→parse→stub |
| SegInfo | **APROVADO** — sem novas permissões/gasto; stub sem Codex |
| SEO técnico | SEM AÇÃO |
| Produto | Aguardando |

## Restrições

Wake 60 min intacto. Sem feature/métricas/CreateAgent/deploy/gasto. Uma interação ativa.
