# Revisão de produto — SPRINT-002
ID: HANDOFF-PROD-004
Referência: HANDOFF-PROD-003 encerrado / critério A3
Data: 2026-12-05T15:32:42.135Z
Status: RESPONDIDO

## Decisão
Reabrir A3 pontualmente. O fluxo automático funcionou às 12h06, mas a evidência ainda não satisfaz o critério de mensagens distintas no mesmo ID e estado. `scripts/invoke-gpt-handoff.ps1:300` usa `$invokeKey = "$id|AGUARDANDO_GPT"`; `scripts/tests/handoff-reliability.ps1:46-47` compara estados diferentes, não novos turnos no mesmo estado. O aceite inicial não elimina essa lacuna.

## Próxima ação
Responsável: Cursor
Ação: corrigir ou comprovar A3 integralmente com casos administrativos sintéticos de dois turnos distintos e eventos duplicados, preservando lock, escopo, permissões e gravação atômica. Registrar evidência e obter novos pareceres QA e SegInfo na mesma versão. Retornar para aceite GPT. Sem nova feature.
