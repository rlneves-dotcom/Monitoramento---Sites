# SPRINT-025 — Importação de registros de aplicação

**Estado:** CONCLUÍDA (aceite GPT, HANDOFF-PROD-032).  
**Handoff:** HANDOFF-PROD-032  
**Referência:** GO + aceite GPT 2026-12-06 / HANDOFF-PROD-031 OK  
**Evidência:** [64-evidencia-sprint-025.md](64-evidencia-sprint-025.md)

## Objetivo

Importar registros de aplicação sintéticos ou previamente redigidos fornecidos pelo usuário autenticado (upload/colagem JSONL), com vínculo ao site e à organização, sem conexão a hospedagem.

## Critérios (GO)

1. JSONL UTF-8; `timestamp` ISO com fuso; `level` DEBUG|INFO|WARN|ERROR; `message` 1–500; sem campos extras.
2. Limites 1 MiB / 1000 regs / 2 KiB linha / 10 lotes ativos; validação integral; teto sob concorrência.
3. Rejeitar URL/segredo; erros só linha+categoria; sem payload em erros/logs/evidências.
4. `requireMembership` + escopo org/site; retenção 30d; soft-remove + purge; stub metadados ≤30d.
5. UI autenticada com microcopy; SEO estratégico/técnico SEM AÇÃO (sem nova rota pública).

**ACORDADA + GO** e **aceite explícito de produto** (GPT). HANDOFF-PROD-032 → **OK**. Rascunho sucessor preservado (painel de diagnóstico).
