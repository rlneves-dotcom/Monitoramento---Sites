# Evidência SPRINT-050 — Filtro da linha do tempo por tipo

**Versão entregue:** branch `cursor/sprint-050-revisao-c931` (SHA no stamp abaixo)  
**Handoff:** HANDOFF-PROD-057 — AGUARDANDO_GPT (não OK)

## Artefatos

| Arquivo | Papel |
|---|---|
| `src/lib/incident-timeline.ts` | `TIMELINE_FILTER`, `filterTimelineItems` |
| `src/components/IncidentTimelinePanel.tsx` | Radiogroup client; empty; CSV intacto |
| `tests/incident-timeline.test.ts` | ALL; por tipo; ordem; vazio |

## Verificações (versão do stamp)

- `npx vitest run tests/incident-timeline.test.ts tests/incident-timeline-export.test.ts` — OK (**15**)
- `npx tsc --noEmit` — OK

## Parecer QA — APROVADO

Todos/tipos; ordem relativa; empty + retorno; CSV export helper inalterado (completo).

## Parecer SegInfo — APROVADO

Filtro só sobre dados já autorizados no painel; autenticado/`noindex`; sem rede.

## Stamp SHA

`44464ca` — preenchido no commit de entrega.

## Fila

**4** candidatas (reposta no GO; acima do limiar ≤3). Sucessor condicional: resumo local de anotações (elegível, **sem GO**).
