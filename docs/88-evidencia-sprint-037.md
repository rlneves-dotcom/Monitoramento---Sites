# Evidência SPRINT-037 — Hipóteses assistidas de diagnóstico

**Versão aceita:** branch `cursor/sprint-037-revisao-c931` @ `219cfdf` (implementação `c2fee2d`)  
**Handoff:** HANDOFF-PROD-044 — **OK**

## Artefatos

| Arquivo | Papel |
|---|---|
| `src/lib/diagnostic-hypotheses.ts` | 3 templates determinísticos; confiança 027; marcador de aceite |
| `src/components/DiagnosticHypothesesPanel.tsx` | UI sugeridas + descarte sessão + aceite |
| `src/components/DiagnosticPanel.tsx` | Integra seção no painel do incidente |
| `src/lib/incident-evidence.ts` | `acceptAssistedHypothesisEvidence` (dedupe) |
| `src/lib/incident-evidence-actions.ts` | `acceptAssistedHypothesisAction` (authz servidor) |
| `tests/diagnostic-hypotheses.test.ts` | Suficientes/insuficientes; confiança; reaceite |

## Verificações (versão `219cfdf`)

- `npx vitest run` (hipóteses + confiança + painel + evidência) — OK (**25**)
- `npx tsc --noEmit` — OK

## Parecer QA — APROVADO @ `219cfdf`

Três templates (suficiente/insuficiente); confiança 027 + bloqueio se indisponível; observação ≠ hipótese ≠ causa; descarte só sessão; persistência só no aceite; dedupe; sem correção automática.

## Parecer SegInfo — APROVADO @ `219cfdf`

Auth no aceite; membership/edição de evidências; isolamento org/site/incidente; revalidação servidor; noindex na página do site.

## Aceite de produto

GPT registrou **ACEITE EXPLÍCITO DE PRODUTO** para `219cfdf` (HANDOFF-PROD-044). SHA confirmado ancestral de HEAD (`047f85e` = docs de pareceres posteriores, sem mudança de código da entrega).

## Fila

**4** candidatas (acima do limiar ≤3). Rascunho sucessora (resumo de saúde na home) elegível, **sem GO**.
