# Evidência SPRINT-046 — Exportação CSV da linha do tempo do incidente

**Versão aceita:** branch `cursor/sprint-046-revisao-c931` @ `468c134`  
**Handoff:** HANDOFF-PROD-053 — **OK**

## Artefatos

| Arquivo | Papel |
|---|---|
| `src/lib/incident-timeline-export.ts` | CSV; filename; reuso timeline + escape S039 |
| `src/app/org/[orgId]/sites/[siteId]/timeline/[incidentId]/csv/route.ts` | Download autenticado; noindex |
| `src/components/IncidentTimelinePanel.tsx` | CTA de exportação |
| `src/components/DiagnosticPanel.tsx` | Passa org/site ao painel |
| `tests/incident-timeline-export.test.ts` | Ordem; vazio; escape; fórmula; filename |

## Verificações (versão `468c134`)

- `npx vitest run tests/incident-timeline-export.test.ts` — OK (**5**)
- `npx tsc --noEmit` — OK

## Parecer QA — APROVADO @ `468c134`

Ordem; UTC; vazio = só cabeçalho; escape; fórmulas; filename `timeline-{8}.csv`; UTF-8 sem BOM.

## Parecer SegInfo — APROVADO @ `468c134`

Membership; incidente no escopo; avisos só do user; `noindex`; sem rede.

## Aceite de produto

GPT registrou **ACEITE EXPLÍCITO DE PRODUTO** para `468c134` (HANDOFF-PROD-053). Cursor confirmou: stamp = entrega; SHA é ancestral de HEAD (`25e5959`); pareceres QA/SegInfo na mesma versão. Sem divergência.

## Fila

**4** candidatas (acima do limiar ≤3). Sucessor condicional: anotações manuais no incidente (elegível, **sem GO**).
