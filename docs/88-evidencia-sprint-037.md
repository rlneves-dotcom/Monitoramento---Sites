# Evidência SPRINT-037 — Hipóteses assistidas de diagnóstico

**Versão:** branch `cursor/sprint-037-revisao-c931` @ `c2fee2d`  
**Handoff:** HANDOFF-PROD-044  

## Artefatos

| Arquivo | Papel |
|---|---|
| `src/lib/diagnostic-hypotheses.ts` | 3 templates determinísticos; confiança 027; marcador de aceite |
| `src/components/DiagnosticHypothesesPanel.tsx` | UI sugeridas + descarte sessão + aceite |
| `src/components/DiagnosticPanel.tsx` | Integra seção no painel do incidente |
| `src/lib/incident-evidence.ts` | `acceptAssistedHypothesisEvidence` (dedupe) |
| `src/lib/incident-evidence-actions.ts` | `acceptAssistedHypothesisAction` (authz servidor) |
| `tests/diagnostic-hypotheses.test.ts` | Suficientes/insuficientes; confiança; reaceite |

## Verificações

- `npx vitest run tests/diagnostic-hypotheses.test.ts tests/diagnostic-confidence.test.ts tests/diagnostic-panel.test.ts` — OK (21)
- `npx tsc --noEmit` — OK

## Pareceres na entrega

| Especialista | Declaração |
|---|---|
| Full-stack | AÇÃO — regras + UI + persistência de aceite |
| Infra | SEM AÇÃO |
| QA | AÇÃO — 3 templates; insuficientes; confiança indisponível; sem auto-fix |
| SegInfo | AÇÃO — authz no aceite; isolamento org/site/incidente; noindex herdado |
| UX/UI | AÇÃO — observação / hipótese / causa separadas |
| SEO estratégico | SEM AÇÃO |
| SEO técnico | SEM AÇÃO — autenticado / noindex |

## Fila

**4** candidatas (acima do limiar ≤3). Sucessor: resumo de saúde na home autenticada.

## Aceite

Produto **aguardando** aceite explícito da versão entregue. **Não OK** nesta transição.
