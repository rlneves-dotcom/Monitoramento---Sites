# Evidência SPRINT-039 — Exportação de evidências do incidente

**Versão aceita:** branch `cursor/sprint-039-revisao-c931` @ `59ca164`  
**Handoff:** HANDOFF-PROD-046 — **OK**

## Artefatos

| Arquivo | Papel |
|---|---|
| `src/lib/incident-evidence-export.ts` | CSV UTF-8; sanitização; authz admin (owner) |
| `src/app/org/[orgId]/sites/[siteId]/evidencias/[incidentId]/csv/route.ts` | GET autenticado; noindex |
| `src/components/IncidentEvidencePanel.tsx` | CTA só para administrador |
| `tests/incident-evidence-export.test.ts` | Redação; fórmulas; isHypothesis |

## Verificações (versão `59ca164`)

- `npx vitest run tests/incident-evidence-export.test.ts` — OK (**5**)
- `npx tsc --noEmit` — OK

## Parecer QA — APROVADO @ `59ca164`

CSV UTF-8; só ativas; `isHypothesis`; redação URL/segredo; fórmulas; escape; CTA só admin.

## Parecer SegInfo — APROVADO @ `59ca164`

Owner no servidor; 401/403; isolamento org/site/incidente; `X-Robots-Tag: noindex`.

## Aceite de produto

GPT registrou **ACEITE EXPLÍCITO DE PRODUTO** para `59ca164` (HANDOFF-PROD-046). SHA confirmado ancestral de HEAD.

## Fila

**4** candidatas (acima do limiar ≤3). Rascunho sucessora (inventário de conectores) elegível, **sem GO**.
