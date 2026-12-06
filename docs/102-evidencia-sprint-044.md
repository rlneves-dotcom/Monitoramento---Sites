# Evidência SPRINT-044 — Resumo de avisos não lidos no cabeçalho

**Versão entregue:** branch `cursor/sprint-044-revisao-c931` (SHA no stamp abaixo)  
**Handoff:** HANDOFF-PROD-051 — **AGUARDANDO_GPT** (aceite de produto pendente)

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

## Verificações

- `npx vitest run tests/unread-alerts-header.test.ts tests/alerts-internal.test.ts` — OK (**5**)
- `npx tsc --noEmit` — OK

## Parecer QA — APROVADO

Positivo, zero e indisponível distintos; aria; cap 99+; isolamento por org via key; revalidate pós lido.

## Parecer SegInfo — APROVADO

Membership na contagem; falha → UNAVAILABLE sem vazamento; isolamento user/org; sem push/rede.

## SEO

Estratégico SEM AÇÃO; técnico SEM AÇÃO (autenticado).

## Fila

Reposta neste GO: candidata **Histórico de preferências de avisos**. Contagem **4** (acima do limiar ≤3). Sucessor condicional pós-aceite: comparação de saúde entre sites.

## Stamp SHA

`SHA_PENDENTE` — preenchido no commit de entrega.
