# Evidência SPRINT-007 — Alertas internos e preferências

**Versão:** `sprint-007-alertas` (branch `cursor/sprint-007-alertas-c931`)  
**Data:** 2026-12-05 (America/Sao_Paulo)  
**Ambiente:** local (Postgres 16 :5433; Next.js 15.5.29)  
**Handoff:** HANDOFF-PROD-009 (GO)

## Critérios A1–A5

| ID | Resultado | Evidência |
|---|---|---|
| A1 | PASS | Avisos só em `CONFIRMED`/`RECOVERED`; source `SYNTHETIC`; vínculo site/incidente |
| A2 | PASS | Dedup `userId+dedupeKey` + tombstone `AlertEmission`; `readAt` por usuário; retenção 90d lidos |
| A3 | PASS | Prefs default true; só o próprio usuário; copy sem e-mail/SMS |
| A4 | PASS | `/org/[orgId]/avisos` + badge não lidos no header; marcar lido individual; badge sintético |
| A5 | PASS | Vitest alertas + regressão 006; `npx vitest run` → **51/51**; `npm run build` OK |

## Pareceres (mesma versão)

| Especialista | Veredito |
|---|---|
| QA | **APROVADO** — 51/51 + build |
| SegInfo | **APROVADO** — isolamento user/org; sem canais externos |
| UX/UI | Lista + indicador + preferências PT-BR |
| Infra / handoff | SEM AÇÃO; wake 60 min intacto |

## Restrições

Sem e-mail, SMS, webhook, rede, gasto, deploy ou CreateAgent. Sem marcar todos como lidos (fora do GO).
