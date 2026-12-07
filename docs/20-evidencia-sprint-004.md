# Evidência SPRINT-004 — Gestão de revisores

**Versão:** `sprint-004-revisores` (branch `cursor/sprint-004-revisores-c931`)  
**Data:** 2026-12-05 (America/Sao_Paulo)  
**Ambiente:** local (Postgres 16 :5433; Next.js 15.5.29)  
**Handoff:** HANDOFF-PROD-006 (GO)

## Critérios A1–A5

| ID | Resultado | Evidência |
|---|---|---|
| A1 | PASS | Convite local com token (exibido 1×); aceite com conta do mesmo e-mail; promoção/revogação de reviewer |
| A2 | PASS | Só owner gerencia; bloqueio self-grant/self-invite; e-mail mismatch; isolamento entre orgs; owner intocável |
| A3 | PASS | `OrganizationInvite` + `MembershipEvent`; hash SHA-256 do token; validade 7d UTC; cancel/expire |
| A4 | PASS | Tela `/org/[orgId]/equipe` PT-BR; orientação solo; estados sucesso/erro/vazio |
| A5 | PASS | Regressão four-eyes 003 no teste de convite; `npx vitest run` → **38/38**; `npm run build` OK |

## Pareceres (mesma versão)

| Especialista | Veredito |
|---|---|
| QA | **APROVADO** — 38/38 + build |
| SegInfo | **APROVADO** — token só hash no DB; sem e-mail externo; four-eyes preservado |
| Infra | Migrate local apenas |
| Handoff/ops | Wake 60 min **não alterado** |

## Restrições

Sem e-mail real, rede, deploy, gasto ou CreateAgent.
