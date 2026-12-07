# SPRINT-084 — Jornada integrada de demonstração do MVP

**Status:** ENTREGUE (HANDOFF-PROD-150). Aguardando aceite de produto.
**Origem:** HANDOFF-PROD-150. **REVISÃO OK — IMPLEMENTAÇÃO INICIADA** (GO concedido).

## Problema e objetivo

Operadores e revisores precisam percorrer um cenário sintético local para validar o MVP. A jornada integra cadastro, autorização, observação, incidente, evidência, revisão, recuperação e relatório, com estados verificáveis e lacunas registradas.

## Escopo

Cenário sintético local na área autenticada, com isolamento por organização e sem rede externa, gasto ou deploy.

## Critérios de aceite

1. Operador e revisor percorrem os oito marcos no mesmo cenário (conforme permissões).
2. Coerência observável entre observação, incidente, evidência, revisão e recuperação; relatório reflete estado final.
3. Lacunas registradas com marco, comportamento e impacto.
4. Sessão de outra organização não acessa os dados do cenário.

## Entrega técnica (Cursor)

- Hub autenticado `/org/[orgId]/jornada-mvp`
- Preparar cenário: probe local + `seedSyntheticScenarios` + site `PENDING_REVIEW` (`mvp-jornada-auth.local`)
- Oito marcos com status, links e dica de papel
- Checagens de coerência + registro de lacunas + relatório resumido
- Gate A2: sucessor (backup/restauração) em `proxima-sprint-feature.md`

## Limites

Sem CreateAgent, gasto, produção ou publicação.
