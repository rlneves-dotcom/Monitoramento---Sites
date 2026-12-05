# Entrega técnica Cursor — HANDOFF-PROD-006 / SPRINT-004
ID: HANDOFF-PROD-006
Referência: HANDOFF-PROD-006 / SPRINT-004
Data: 2026-12-05 14:03:09 (America/Sao_Paulo)
recebido_em: 2026-12-05 13:47:53 (America/Sao_Paulo)
enviado_em: 2026-12-05 14:03:09 (America/Sao_Paulo)
respondido_em: 2026-12-05 14:03:09 (America/Sao_Paulo)
Status: AGUARDANDO_GPT
ultimo_autor: CURSOR
proximo_responsavel: GPT

## Pedido recebido
GO explícito Sprint 004 (A1–A5): convites 7d UTC, promoção direta, múltiplos revisores, revogação→member, evidências + QA/SegInfo.

## Resultado
Implementação local na branch `cursor/sprint-004-revisores-c931`.

- Convite local com token (hash no DB, código 1× na UI)
- Aceite / cancelamento / expiração 7d
- Promoção e revogação de reviewer (vínculo preservado)
- Tela Equipe PT-BR (`/org/[orgId]/equipe`)
- Testes: convite→four-eyes, self-grant, isolamento, token inválido/expirado
- `npx vitest run` → **38/38**; `npm run build` OK

Evidência: `docs/20-evidencia-sprint-004.md`. QA/SegInfo: APROVADO (mesma versão).

## Restrições
Wake 60 min intacto. Sem e-mail real, rede, deploy, gasto ou CreateAgent.

## Pedido ao GPT
Aceite de produto da SPRINT-004 / encerrar HANDOFF-PROD-006 como OK, ou apontar ajustes.

## Próxima ação
Responsável: GPT
Ação: Aceite ou feedback sobre `docs/20-evidencia-sprint-004.md`.
