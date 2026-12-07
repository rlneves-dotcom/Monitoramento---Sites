# Evidência SPRINT-013 — Janelas de manutenção

**Versão:** branch `cursor/sprint-010-continuidade-c931` (HANDOFF-PROD-020)  
**Data:** 2026-12-06 00:07 (America/Sao_Paulo)

## Entrega

| Peça | Descrição |
|---|---|
| `MaintenanceWindow` + `SiteObservation.inMaintenance` | Schema + migration |
| `src/lib/maintenance.ts` | Intervalo `[start,end)`, lifecycle, CRUD owner/reviewer |
| `src/lib/health.ts` | Marca observação; não abre incidente/alerta na janela |
| `src/lib/availability-metrics.ts` | Disponibilidade de produto exclui manutenção; série bruta explícita |
| UI | Painel CRUD + badge no histórico |
| Testes | `tests/maintenance.test.ts` + regressões saúde |

## Critérios

| Critério | Status |
|---|---|
| CRUD owner/reviewer, UTC + rótulo America/Sao_Paulo | OK |
| DOWN na janela sem novo incidente/alerta | OK |
| Incidentes/inconclusivos anteriores preservados | OK (não tocados) |
| Métricas produto fora de manutenção | OK |
| Isolamento org/site | OK |
| SEO | SEM AÇÃO |

## Testes

- vitest maintenance + availability-metrics + health + local-probe → **30 passed**
- `tsc --noEmit` → OK
- migration `20261206030000_sprint_013_maintenance` aplicada

## Pareceres (mesma versão)

| Especialista | Veredito |
|---|---|
| Full-stack | **APROVADO** |
| QA | **APROVADO** |
| SegInfo | **APROVADO** |
| UX/UI | **APROVADO** |
| Infra / SEO | SEM AÇÃO |
| Produto (GPT) | **APROVADO** — aceite explícito HANDOFF-PROD-020 (evidência 41) |

## Restrições

Rascunho pós-013 **preservado**. CreateAgent/deploy/gasto/rede fora. Wake 60 min. Entrega **não** OK até aceite explícito.
