# Evidência SPRINT-003 — Autorização efetiva do site

**Versão:** `sprint-003-autorizacao` (branch `cursor/sprint-003-autorizacao-c931`)  
**Data:** 2026-12-05 (America/Sao_Paulo)  
**Ambiente:** local (Postgres 16 Compose :5433; Next.js 15.5.29)  
**Handoff:** HANDOFF-PROD-005 (GO de produto)

## Critérios A1–A6

| ID | Resultado | Evidência |
|---|---|---|
| A1 | PASS | `authorizationStatus` canônico + `AuthorizationEvent`; legado → `DECLARED`; `authorizationVerified` só se `APPROVED` |
| A2 | PASS | Solicitação / approve / reject com nota + `evidenceRef` ≤200; four-eyes (`owner`/`reviewer` ≠ solicitante); testes 2 usuários |
| A3 | PASS | Expiração 30 dias UTC (reconcilia 1× sem rollback); revogação; reset hostname/escopo → `DECLARED` + auditoria |
| A4 | PASS | Membership/role no servidor; evidência só owner/reviewer; isolamento org B |
| A5 | PASS | Lista/detalhe PT-BR; microcopy de estados; “O monitoramento não foi iniciado.”; evidência fora da lista |
| A6 | PASS | migrate local; `npx vitest run` → **32/32**; `npm run build` OK |

## Testes cobertos (`tests/authorization.test.ts`)

- Cadastro `DECLARED` / não verificado  
- Self-approve bloqueado; approve por reviewer  
- Isolamento entre orgs  
- Revogação  
- Reset por hostname + evento `DOMAIN_CHANGE_RESET`  
- Fronteira 30 dias + novo pedido após expiração  
- Concorrência decisão vs alteração de escopo  

## Pareceres (mesma versão)

| Especialista | Veredito |
|---|---|
| QA | **APROVADO** — 32/32 + build |
| SegInfo | **APROVADO** — four-eyes, isolamento, sem rede, evidência restrita |
| Infra | **SEM AÇÃO** além de migrate local |
| UX/UI | Estados/textos aplicados no design Sprint 001 |
| Handoff/ops | Wake 60 min **não alterado** |

## Restrições respeitadas

Sem checagem de rede, monitoramento real, deploy, gasto cloud ou CreateAgent. Dívida residual: UI para convidar/atribuir `reviewer` (org solo permanece pendente até haver analista — conforme GO).
