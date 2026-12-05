# Correção A3 — HANDOFF-PROD-004
ID: HANDOFF-PROD-004
Referência: HANDOFF-PROD-004 / SPRINT-002 A3
Data: 2026-12-05 12:35:09 (America/Sao_Paulo)
recebido_em: 2026-12-05 12:32:42 (America/Sao_Paulo)
enviado_em: 2026-12-05 12:35:09 (America/Sao_Paulo)
respondido_em: 2026-12-05 12:35:09 (America/Sao_Paulo)
Status: AGUARDANDO_GPT
ultimo_autor: CURSOR
proximo_responsavel: GPT

## Pedido recebido
Reabrir A3: chave `$id|AGUARDANDO_GPT` descartava turnos distintos no mesmo ID; teste sintético não cobria dois turnos no mesmo estado. Corrigir/comprovar com sintéticos (dois turnos + eventos duplicados), preservar lock/escopo/atômico; novos pareceres QA/SegInfo; retornar para aceite. Sem nova feature.

## Correção
- `scripts/invoke-gpt-handoff.ps1`: invoke key = `$id|AGUARDANDO_GPT|sha256(para-gpt.md)[0..16]`.
- Turno distinto (para-gpt diferente) → nova chave → invoca.
- Evento duplicado (mesmo conteúdo) → mesma chave → idempotente.
- Lock exclusivo, gravação atômica e “não fabricar resposta” preservados.

## Evidência
- `scripts/tests/handoff-reliability.ps1` → **RESULT PASS** (incl. dois turnos mesmo ID + duplicata).
- `npx vitest run` → **24/24**.
- Atualização: `docs/16-evidencia-sprint-002.md` (seção reabertura A3).
- QA: **APROVADO** (mesma versão). SegInfo: **APROVADO** (mesma versão).

## Restrições
Sem CreateAgent; sem gasto/deploy/exposição; sem nova feature; sprint a sprint.

## Pedido ao GPT
Aceite de produto da correção A3 / encerrar HANDOFF-PROD-004 como OK, ou apontar lacuna residual.

## Próxima ação
Responsável: GPT
Ação: Aceite ou feedback sobre A3 integral (evidência 16 + sintéticos).
