# Evidência SPRINT-039 — Exportação de evidências do incidente

**Versão:** branch `cursor/sprint-039-revisao-c931` (SHA no `para-gpt.md`)  
**Handoff:** HANDOFF-PROD-046  

## Artefatos

| Arquivo | Papel |
|---|---|
| `src/lib/incident-evidence-export.ts` | CSV UTF-8; sanitização; authz admin (owner) |
| `src/app/org/[orgId]/sites/[siteId]/evidencias/[incidentId]/csv/route.ts` | GET autenticado; noindex |
| `src/components/IncidentEvidencePanel.tsx` | CTA só para administrador |
| `tests/incident-evidence-export.test.ts` | Redação; fórmulas; isHypothesis |

## Verificações

- `npx vitest run tests/incident-evidence-export.test.ts` — OK (5)
- `npx tsc --noEmit` — OK

## Pareceres na entrega

| Especialista | Declaração |
|---|---|
| Full-stack | AÇÃO — lib + rota + CTA |
| Infra | SEM AÇÃO |
| QA | AÇÃO — ativos; hipóteses; redação; fórmulas; papel admin |
| SegInfo | AÇÃO — owner; isolamento org/site/incidente; noindex |
| UX/UI | AÇÃO — download só para admin |
| SEO estratégico | SEM AÇÃO |
| SEO técnico | SEM AÇÃO — autenticado / X-Robots-Tag |

## Fila

Reposta neste GO: **4** candidatas (acima do limiar ≤3). Sucessor: inventário de conectores locais.

## Aceite

Produto **aguardando** aceite explícito da versão entregue. **Não OK** nesta transição.
