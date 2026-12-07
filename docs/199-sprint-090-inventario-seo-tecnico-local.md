# SPRINT-090 — Inventário SEO técnico local das páginas públicas

**Status:** CONCLUÍDA (HANDOFF-PROD-156 OK @ `c734b4a`).  
**Origem:** HANDOFF-PROD-156 (A1 após OK HANDOFF-PROD-155). **REVISÃO OK — IMPLEMENTAÇÃO INICIADA** (mandato 06/12/2026). Aceite de produto explícito na evidência 201.

## Problema e objetivo

Produto e SEO precisam saber quais sinais de descoberta as páginas públicas já expõem e quais lacunas existem frente a `docs/05`, classificando prontidão e decisões Renato (R6).

## Escopo

Consulta local a `src/app` público + docs. Sem rede, gasto, CreateAgent, deploy, publicação ou ativação de indexação.

## Critérios de aceite

1. Tabela de rotas públicas com sinais SEO, referência local e prontidão; sinais ausentes explícitos.
2. Lacunas vs `docs/05` e pontos R6.
3. Isolamento local preservado.

## Entrega técnica

| Peça | Papel |
|---|---|
| `docs/200-inventario-seo-tecnico-local.md` | Inventário + lacunas R6 |
| `docs/201-evidencia-sprint-090.md` | Evidência / QA / SegInfo / SEO |
| Gate A2 | Sucessor em `proxima-sprint-feature.md` |

## Limites

Sem CreateAgent, gasto, produção ou rede. Aceite de produto fica para o GPT.
