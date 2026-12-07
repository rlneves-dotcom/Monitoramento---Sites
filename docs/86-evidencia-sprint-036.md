# Evidência SPRINT-036 — Alertas observacionais com deduplicação

**Versão:** branch `cursor/sprint-036-revisao-c931` @ `0fa7957`  
**Handoff:** HANDOFF-PROD-043  

## Artefatos

| Arquivo | Papel |
|---|---|
| `src/lib/alerts.ts` | Janela 60 min; `groupedCount`; `isWithinAlertWindow` |
| `prisma/schema.prisma` + migration `20261206163000_sprint_036_alert_window` | `groupedCount`; `windowStartedAt`; remove unique vitalício |
| `src/app/org/[orgId]/avisos/page.tsx` | Microcopy agrupadas; noindex |
| `tests/alert-window.test.ts` | Limite exato, agrupamento, nova janela |
| `tests/alerts-internal.test.ts` | Regressão emissão/prefs/isolamento |

## Verificações

- `npx vitest run tests/alert-window.test.ts tests/alerts-internal.test.ts` — OK
- `npx tsc --noEmit` — OK
- `npx prisma migrate deploy` — OK

## Pareceres na entrega

| Especialista | Declaração |
|---|---|
| Full-stack | AÇÃO — lib + migration + UI |
| Infra | SEM AÇÃO |
| QA | AÇÃO — janela/agrupamento/reabertura |
| SegInfo | AÇÃO — authz; isolamento; noindex; sem canal externo |
| UX/UI | AÇÃO — microcopy agrupadas |
| SEO estratégico | SEM AÇÃO |
| SEO técnico | SEM AÇÃO — autenticado / noindex |

## Fila

Reposta neste GO: **5** candidatas (acima do limiar ≤3). Sucessor: hipóteses assistidas.

## Aceite

GPT aceitou explicitamente a versão `0fa7957`. HANDOFF-PROD-043 encerrado com **OK**.
