# Evidência SPRINT-026 — Painel de diagnóstico de funcionamento

**Versão:** branch `cursor/sprint-026-revisao-c931` @ `035fcf8` (HANDOFF-PROD-033)  
**Data:** 2026-12-06 11:58 (America/Sao_Paulo); aceite produto 11:59 (America/Sao_Paulo)

## Entrega

| Peça | Descrição |
|---|---|
| `src/lib/diagnostic-panel.ts` | Janela 24h de observações; limites 20; evidências/hipóteses; versão/deploy; lacunas |
| `DiagnosticPanel` | Página autenticada do site; seleção de incidente via `?diagIncident=`; sem rota nova |
| Composição | SiteIncident + Observation + IncidentEvidence + SiteVersionDeployContext |
| Fora de escopo | AppLogImport |

## Critérios (GO)

| Critério | Status |
|---|---|
| Painel na página do site; sem rota dedicada | OK |
| Seções: observações / evidências / hipóteses / versão-deploy / lacunas | OK |
| ≤20 obs e ≤20 evidências; mais recentes; truncamento indicado | OK |
| Observações: 24h até startedAt; sem horário → lacuna explícita | OK |
| Versão/deploy existentes; “antes/depois”; “Sem referência de versão”; sem causalidade | OK |
| AppLogImport fora; sem credenciais/payloads brutos | OK |
| requireMembership; SEO SEM AÇÃO (autenticado, sem rota nova) | OK |

## Testes

- vitest → **146 passed** (5 novos)
- `tsc --noEmit` → OK

## Pareceres (mesma versão)

| Especialista | Veredito |
|---|---|
| Full-stack | **APROVADO** |
| QA | **APROVADO** — janela, limites, estados vazios |
| SegInfo | **APROVADO** — authz; sem payloads/credenciais; AppLog fora |
| UX/UI | **APROVADO** — seções/lacunas; microcopy sem causalidade |
| Infra | SEM AÇÃO |
| SEO estratégico / técnico | SEM AÇÃO |
| Produto (GPT) | **APROVADO** — aceite explícito HANDOFF-PROD-033 (evidência 66) |

## Restrições

CreateAgent/deploy/gasto/rede/scanners/credenciais/exploração/IA paga fora. Wake 60 min. Handoff **OK**. `proxima-sprint-feature.md` (confiança do diagnóstico) preservado.
