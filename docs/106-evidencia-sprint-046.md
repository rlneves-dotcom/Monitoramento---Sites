# Evidência SPRINT-046 — Exportação CSV da linha do tempo do incidente

**Versão entregue:** branch `cursor/sprint-046-revisao-c931` (SHA no stamp abaixo)  
**Handoff:** HANDOFF-PROD-053 — AGUARDANDO_GPT (não OK)

## Artefatos

| Arquivo | Papel |
|---|---|
| `src/lib/incident-timeline-export.ts` | CSV; filename; reuso timeline + escape S039 |
| `src/app/org/[orgId]/sites/[siteId]/timeline/[incidentId]/csv/route.ts` | Download autenticado; noindex |
| `src/components/IncidentTimelinePanel.tsx` | CTA de exportação |
| `src/components/DiagnosticPanel.tsx` | Passa org/site ao painel |
| `tests/incident-timeline-export.test.ts` | Ordem; vazio; escape; fórmula; filename |

## Verificações (versão do stamp)

- `npx vitest run tests/incident-timeline-export.test.ts` — OK (**5**)
- `npx tsc --noEmit` — OK

## Parecer QA — APROVADO

Ordem das linhas/colunas; `at` ISO UTC; vazio = só cabeçalho; escape de `,`/`"`/quebras; neutralização `=`; filename `timeline-{8}.csv`; UTF-8 sem BOM.

## Parecer SegInfo — APROVADO

Rota com membership (`getIncidentUnifiedTimeline`); incidente no escopo org/site; avisos só do usuário autenticado; `X-Robots-Tag: noindex`; sem rede.

## Stamp SHA

`468c134` — preenchido no commit de entrega.

## Fila

**4** candidatas (reposta no GO; acima do limiar ≤3). Sucessor condicional: anotações manuais no incidente (elegível, **sem GO**).
