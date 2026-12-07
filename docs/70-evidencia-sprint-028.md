# Evidência SPRINT-028 — Recomendações de manutenção

**Versão:** branch `cursor/sprint-028-revisao-c931` @ `fa8bf27` (HANDOFF-PROD-035)  
**Data:** 2026-12-06 12:14 (America/Sao_Paulo); aceite produto 12:15 (America/Sao_Paulo)

## Entrega

| Peça | Descrição |
|---|---|
| `MaintenanceRecommendation` | Migration + Prisma; vínculo site/incidente |
| `maintenance-recommendation.ts` | Estados, sinal mínimo, confiança, impacto, follow-up |
| Actions + panel | CRUD/revisão/acompanhamento na página autenticada do site |
| Fora | Execução automática, patch/PR/deploy, rota pública, IA paga |

## Critérios (GO)

| Critério | Status |
|---|---|
| Modelo + migration + CRUD authz site | OK |
| Sinal verificável + confiança + Evidência insuficiente | OK |
| Transições servidor (rascunho/revisão/aprovação/acompanhamento/encerrada) | OK |
| Impacto sem R$; follow-up na recomendação | OK |
| MaintenanceWindow preservado; sem rota pública | OK |
| Microcopy aprovação ≠ execução | OK |

## Testes

- vitest → **161 passed** (6 novos)
- `tsc --noEmit` → OK

## Pareceres (mesma versão)

| Especialista | Veredito |
|---|---|
| Full-stack | **APROVADO** |
| QA | **APROVADO** — regras de estado, evidência insuficiente, isolamento por escopo |
| SegInfo | **APROVADO** — membership/reviewer; sem rede/credenciais; sem execução |
| UX/UI | **APROVADO** — microcopy aprovação/acompanhamento |
| Infra | SEM AÇÃO |
| SEO estratégico / técnico | SEM AÇÃO |
| Produto (GPT) | **APROVADO** — aceite explícito HANDOFF-PROD-035 (commit `fa8bf27`) |

## Restrições

CreateAgent/deploy/gasto/rede/scanners/credenciais/exploração/IA paga fora. Wake 60 min. Handoff **OK**. Sucessor condicional pós-aceite: histórico de recuperação (fila).
