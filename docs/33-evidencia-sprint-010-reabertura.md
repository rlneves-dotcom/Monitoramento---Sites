# Evidência SPRINT-010 — reabertura A1/A3 (HANDOFF-PROD-014)

**Versão:** `sprint-010-continuidade` (branch `cursor/sprint-010-continuidade-c931`)  
**Data:** 2026-12-05 23:30 (America/Sao_Paulo)  
**Handoff:** HANDOFF-PROD-014 (**aceite de produto GPT 2026-12-05 23:31 America/Sao_Paulo**)

## Falha observada (ciclo real)

| Item | Evidência |
|---|---|
| A1 | `watcher` OK ~23:21; `wake-hook` `Skip wake/gpt status=OK`; nenhuma proposta até intervenção Renato ~23:27 |
| A3 | `wake-api.log` 23:20:17–20: Prepare×2 → POST 409 + POST OK concorrentes → STEER OK (corrida antes do Register coalesce) |

## Correções

| Item | Correção |
|---|---|
| A1 | Hook em `OK` chama `scripts/continue-after-ok.ps1`: elegibilidade (BLOQUEIO, dívida, rascunho) → `AGUARDANDO_GPT` + invoke Codex; log `continuidade.log`; idempotência `wake/last-continuity.json` |
| A3 | Lock exclusivo por ID (`wake/locks/api-*.lock`) serializa follow-ups; segundo processa após Register e faz **Coalesce skip** |

## Testes (mesma versão)

- `scripts/tests/sprint-010-coalesce.ps1` → **ALL PASS** (correlação, janela 3s, lock, coalesce pós-POST_OK, DryRun continuidade)
- `scripts/tests/handoff-reliability.ps1` → **RESULT PASS**
- DryRun wake + continue-after-ok observáveis em log

## Pareceres

| Especialista | Veredito |
|---|---|
| Handoff-ops | **APROVADO** |
| QA | **APROVADO** — sintéticos cobrem corrida e skip OK |
| SegInfo | **APROVADO** — sem ampliar permissões; falhas logadas |
| SEO técnico | SEM AÇÃO — sem impacto público |
| Produto (GPT) | **APROVADO** — correções A1/A3 (do-gpt.md) |

## Aceite de produto

**APROVADO** (HANDOFF-PROD-014). A1 e A3 encerrados. Feature de métricas permanece sem GO. Handoff encerrado `OK`.

## Restrições

Wake 60 min intacto. Rascunho de métricas **não** autorizado. Sem CreateAgent/deploy/gasto.
