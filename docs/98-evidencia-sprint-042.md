# Evidência SPRINT-042 — Linha do tempo unificada do incidente

**Versão entregue:** branch `cursor/sprint-042-revisao-c931` (SHA no stamp abaixo)  
**Handoff:** HANDOFF-PROD-049 — **AGUARDANDO_GPT** (aceite de produto pendente)

## Artefatos

| Arquivo | Papel |
|---|---|
| `src/lib/incident-timeline.ts` | Janela, merge, desempate, `getIncidentUnifiedTimeline` |
| `src/components/IncidentTimelinePanel.tsx` | UI da sequência unificada |
| `src/components/DiagnosticPanel.tsx` | Integração na superfície do incidente |
| `tests/incident-timeline.test.ts` | Janela inclusiva; ordem; soft-remove; empty |

## Verificações

- `npx vitest run tests/incident-timeline.test.ts` — OK (**7**)
- `npx tsc --noEmit` — OK

## Parecer QA — APROVADO

Janela `[startedAt, recoveredAt|now]` inclusiva; incidente aberto usa `now`; desempate estável tipo+id; evidência `removedAt` excluída; empty state; origem de observação do site.

## Parecer SegInfo — APROVADO

`requireMembership` + incidente scoped org/site; avisos filtrados por `userId`; sem payload/destinatários; noindex na página do site.

## SEO

Estratégico SEM AÇÃO; técnico SEM AÇÃO (autenticado / noindex).

## Fila

Reposta neste GO: candidata **Exportação CSV da linha do tempo do incidente**. Contagem **4** (acima do limiar ≤3). Rascunho S042 `rascunho_consumido`. Sucessor condicional pós-aceite: filtro de avisos por site.

## Stamp SHA

`SHA_PENDENTE` — preenchido no commit de entrega.
