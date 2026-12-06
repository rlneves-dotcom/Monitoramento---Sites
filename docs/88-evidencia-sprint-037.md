# Evidência SPRINT-037 — Hipóteses assistidas de diagnóstico

**Versão verificada:** branch `cursor/sprint-037-revisao-c931` tip `219cfdf` (implementação `c2fee2d`)  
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

## Verificações (mesma versão)

- `npx vitest run tests/diagnostic-hypotheses.test.ts tests/diagnostic-confidence.test.ts tests/diagnostic-panel.test.ts tests/incident-evidence.test.ts` — OK (**25**)
- `npx tsc --noEmit` — OK

## Parecer QA (conclusivo) — SHA `219cfdf`

| Item | Resultado |
|---|---|
| Template falha recorrente (suficiente / insuficiente) | OK — testes dedicados |
| Template divergência de fontes (suficiente / insuficiente) | OK — LOCAL×SYNTHETIC e caso sem 2ª fonte |
| Template recuperação pós-falha (suficiente / insuficiente) | OK — falha→sucesso e caso sem par |
| Confiança 027 exibida; aceite bloqueado se indisponível | OK — `confidenceAvailable=false` / `canAcceptHypothesis` |
| Distinção observação / hipótese / causa | OK — microcopy + seções separadas; causa nunca auto-confirmada |
| Descarte só na sessão | OK — `useState` no cliente; sem persistência de descarte |
| Persistência só após aceite explícito | OK — `acceptAssistedHypothesisAction` → `IncidentEvidence` hipótese |
| Dedupe de reenvio | OK — `acceptKey` / `alreadyAccepted` / retorno `created:false` |
| Ausência de correções automáticas | OK — nenhum side-effect de remediação |

**Veredito QA:** APROVADO na versão `219cfdf`. Sem falhas bloqueantes.

## Parecer SegInfo (conclusivo) — SHA `219cfdf`

| Item | Resultado |
|---|---|
| Autenticação no aceite | OK — `getCurrentUser()`; redirect `/login` |
| Vínculo org + permissão de edição de evidências | OK — `requireIncidentEditPermission` / membership |
| Isolamento org / site / incidente | OK — queries e `requireIncidentInScope` com os três IDs |
| Revalidação de sinais no servidor antes do aceite | OK — reconstrói view e `canAcceptHypothesis` |
| noindex | OK — página do site `robots: { index: false, follow: false }` |

**Veredito SegInfo:** APROVADO na versão `219cfdf`. Sem falhas bloqueantes.

## Pareceres agregados

| Especialista | Declaração |
|---|---|
| Full-stack | ENTREGUE |
| Infra | SEM AÇÃO |
| QA | APROVADO — `219cfdf` |
| SegInfo | APROVADO — `219cfdf` |
| UX/UI | ENTREGUE — observação/hipótese/causa |
| SEO estratégico | SEM AÇÃO |
| SEO técnico | SEM AÇÃO — autenticado / noindex |

## Fila

**4** candidatas (acima do limiar ≤3). Sucessor: resumo de saúde na home autenticada (rascunho elegível, sem GO).

## Aceite

QA e SegInfo aprovam a mesma versão `219cfdf`. Produto pode emitir **aceite explícito**. **OK** só após esse aceite.
