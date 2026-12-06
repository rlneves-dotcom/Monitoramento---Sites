# Evidência SPRINT-044 — Resumo de avisos não lidos no cabeçalho

**Versão aceita:** branch `cursor/sprint-044-revisao-c931` @ `37c0bc4`  
**Handoff:** HANDOFF-PROD-051 — **OK**

## Artefatos

| Arquivo | Papel |
|---|---|
| `src/lib/alerts.ts` | `UnreadAlertsView`; `countUnreadAlerts`; microcopy; `formatUnreadBadgeCount` |
| `src/components/OrgAppHeader.tsx` | Passa view tipada; `key` por org |
| `src/components/AppHeader.tsx` | Badge positivo / zero / indisponível + aria |
| `src/lib/alert-actions.ts` | `revalidatePath(..., "layout")` após mark-read |
| `src/app/globals.css` | Estilos zero / unavailable |
| `tests/unread-alerts-header.test.ts` | Cap 99+; microcopy distinta |
| `tests/alerts-internal.test.ts` | Ajuste ao contrato OK |

## Verificações (versão `37c0bc4`)

- `npx vitest run tests/unread-alerts-header.test.ts tests/alerts-internal.test.ts` — OK (**5**)
- `npx tsc --noEmit` — OK

## Parecer QA — APROVADO @ `37c0bc4`

Positivo, zero e indisponível distintos; aria; cap 99+; isolamento por org via key; revalidate pós lido.

## Parecer SegInfo — APROVADO @ `37c0bc4`

Membership na contagem; falha → UNAVAILABLE sem vazamento; isolamento user/org; sem push/rede.

## Aceite de produto

GPT registrou **ACEITE EXPLÍCITO DE PRODUTO** para o SHA do stamp (`37c0bc4`) (HANDOFF-PROD-051). Cursor confirmou: stamp = entrega; SHA é ancestral de HEAD (`d4e104a`); pareceres QA/SegInfo na mesma versão. Sem divergência.

## Fila

**4** candidatas (acima do limiar ≤3). Sucessor condicional: comparação de saúde entre sites (elegível, **sem GO**).
