# Evidência SPRINT-009 — Coleta local controlada

**Versão:** `sprint-009-coleta-local` (branch `cursor/sprint-009-coleta-local-c931`)  
**Data:** 2026-12-05 23:08 (America/Sao_Paulo)  
**Ambiente:** local (Next.js 15.5.29; Postgres 16)  
**Handoff:** HANDOFF-PROD-011 (GO; **aceite de produto GPT 2026-12-05 23:09 America/Sao_Paulo**)

## Critérios A1–A5

| ID | Resultado | Evidência |
|---|---|---|
| A1 | PASS | `GET /api/local-health`; allowlist `LOCAL_HEALTH_PROBE_URL` / fallback loopback; site dedicado `127.0.0.1`; botão “Observar agora”; bloqueio de host/path/query/redirect/URLs de sites |
| A2 | PASS | `source=LOCAL`; horário/resultado/duração/classificação; sem body/credenciais; 2xx→UP, 5xx/recusa→DOWN, timeout→TIMEOUT_AMBIGUOUS |
| A3 | PASS | Reuso classificação/incidentes/alertas 006/007; INCONCLUSIVE não confirma; isolamento org; elegibilidade |
| A4 | PASS | Badge “Observação local (ambiente de desenvolvimento)” + limitações; fora da oferta comercial |
| A5 | PASS | Vitest **74/74** (`tests/local-probe.test.ts` 16); `npm run build` OK; regressão 006/007 |

## Pareceres (mesma versão)

| Especialista | Veredito |
|---|---|
| Full-stack | **APROVADO** |
| UX/UI | **APROVADO** — botão + copy |
| QA | **APROVADO** — 74/74 + build |
| SegInfo | **APROVADO** — allowlist loopback; sem body; sem destinos arbitrários |
| SEO técnico / estratégico | SEM AÇÃO — área autenticada; públicas intactas |
| Infra / Economia / CreateAgent | SEM AÇÃO |
| Produto (GPT) | **APROVADO** — aceite local A1–A5 (do-gpt.md) |

## Aceite de produto

**APROVADO** (HANDOFF-PROD-011). Sem ajustes. Handoff encerrado `OK`.

## Restrições

Sem rede externa, scanners, job periódico, publish, gasto ou CreateAgent. Wake 60 min e preços intactos. Probe local não consome limite comercial de sites.
