# Evidência SPRINT-042 — Linha do tempo unificada do incidente

**Versão aceita:** branch `cursor/sprint-042-revisao-c931` @ `0a74a8f`  
**Handoff:** HANDOFF-PROD-049 — **OK**

## Artefatos

| Arquivo | Papel |
|---|---|
| `src/lib/incident-timeline.ts` | Janela, merge, desempate, `getIncidentUnifiedTimeline` |
| `src/components/IncidentTimelinePanel.tsx` | UI da sequência unificada |
| `src/components/DiagnosticPanel.tsx` | Integração na superfície do incidente |
| `tests/incident-timeline.test.ts` | Janela inclusiva; ordem; soft-remove; empty |

## Verificações (versão `0a74a8f`)

- `npx vitest run tests/incident-timeline.test.ts` — OK (**7**)
- `npx tsc --noEmit` — OK

## Parecer QA — APROVADO @ `0a74a8f`

Janela `[startedAt, recoveredAt|now]` inclusiva; incidente aberto usa `now`; desempate estável tipo+id; evidência `removedAt` excluída; empty state; origem de observação do site.

## Parecer SegInfo — APROVADO @ `0a74a8f`

`requireMembership` + incidente scoped org/site; avisos filtrados por `userId`; sem payload/destinatários; noindex na página do site.

## Aceite de produto

GPT registrou **ACEITE EXPLÍCITO DE PRODUTO** para o SHA do stamp (`0a74a8f`) (HANDOFF-PROD-049). Cursor confirmou: stamp = entrega; SHA é ancestral de HEAD (`cf83229`); pareceres QA/SegInfo na mesma versão. Sem divergência.

## Fila

**4** candidatas (acima do limiar ≤3). Sucessor condicional: filtro de avisos por site (elegível, **sem GO**).
