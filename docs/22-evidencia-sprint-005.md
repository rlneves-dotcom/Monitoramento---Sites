# Evidência SPRINT-005 — Catálogo de planos e limites internos

**Versão:** `sprint-005-planos` (branch `cursor/sprint-005-planos-c931`)  
**Data:** 2026-12-05 (America/Sao_Paulo)  
**Ambiente:** local (Postgres 16 :5433; Next.js 15.5.29)  
**Handoff:** HANDOFF-PROD-007 (GO)

## Critérios A1–A5

| ID | Resultado | Evidência |
|---|---|---|
| A1 | PASS | `src/lib/plans/catalog.ts` — 9 planos; preços/franquias de `02-planos-e-financas.md`; Enterprise sem preço; pendências Free = notes/NOT_DEFINED |
| A2 | PASS | `Organization.planCode` + migrate SQL; default Developer; `CUSTOM_LEGACY` preserva limite; só owner altera (`assignPlan`) |
| A3 | PASS | Downgrade não apaga sites; `overLimit` bloqueia create/reativar; desativar libera; lock `FOR UPDATE` |
| A4 | PASS | `/org/[orgId]/plano` PT-BR — plano, preço ref./Sob consulta, ativos/limite, excedente, “Sem cobrança real neste ambiente” |
| A5 | PASS | Isolamento + owner-only; `npx vitest run` → **44/44**; `npm run build` OK |

## Pareceres (mesma versão)

| Especialista | Veredito |
|---|---|
| QA | **APROVADO** — 44/44 + build |
| SegInfo | **APROVADO** — alteração de plano só owner; isolamento org; sem cobrança/rede |
| Infra | Migrate local apenas (`20261205173000_sprint_005_plans`) |
| UX/UI | Painel Plano + link no header/sites |
| Handoff/ops | Wake 60 min **não alterado** |

## Restrições

Sem checkout, cobrança, assinatura real, rede, deploy, gasto ou CreateAgent. Preços/franquias e frequência 5 min preservados.
