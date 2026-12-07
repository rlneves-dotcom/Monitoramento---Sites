# Evidência SPRINT-006 — Estado de saúde e histórico

**Versão:** `sprint-006-saude` (branch `cursor/sprint-006-saude-c931`)  
**Data:** 2026-12-05 (America/Sao_Paulo)  
**Ambiente:** local (Postgres 16 :5433; Next.js 15.5.29)  
**Handoff:** HANDOFF-PROD-008 (GO)

## Critérios A1–A5

| ID | Resultado | Evidência |
|---|---|---|
| A1 | PASS | `SiteObservation` com source `SYNTHETIC`; sem HTML/segredos; isolamento por org |
| A2 | PASS | Classificação determinística: 2 DOWN → `CONFIRMED_FAILURE`; restrito → `INCONCLUSIVE`; UP após falha → `RECOVERED` |
| A3 | PASS | Um incidente por condição em aberto; início/confirmação/recuperação; sem causa raiz inventada |
| A4 | PASS | Lista + detalhe PT-BR; badge “Dados sintéticos (local)”; vazio “Ainda não há verificações”; elegibilidade |
| A5 | PASS | Seed cenários + Vitest; só `APPROVED`+`active`; retenção 100; `npx vitest run` → **48/48**; `npm run build` OK |

## Pareceres (mesma versão)

| Especialista | Veredito |
|---|---|
| QA | **APROVADO** — 48/48 + build |
| SegInfo | **APROVADO** — elegibilidade no servidor; isolamento; origem sintética explícita |
| UX/UI | Lista/detalhe com texto + indicador de cor acessível |
| Infra | SEM AÇÃO (migrate local apenas) |
| Handoff/ops | Wake 60 min **não alterado** |

## Restrições

Sem rede, scanners, monitoramento real, alertas, gasto, deploy ou CreateAgent. Frequência 5 min preservada como premissa comercial (sem scheduler nesta sprint).
