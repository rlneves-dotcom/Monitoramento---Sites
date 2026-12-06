# Evidência SPRINT-049 — Marcação local de falso positivo

**Versão entregue:** branch `cursor/sprint-049-revisao-c931` (SHA no stamp abaixo)  
**Handoff:** HANDOFF-PROD-056 — AGUARDANDO_GPT (não OK)

## Artefatos

| Arquivo | Papel |
|---|---|
| `prisma/schema.prisma` + migration `20261206250000_sprint_049_alert_false_positive` | `falsePositiveAt` |
| `src/lib/alerts.ts` | `markAlertFalsePositive` idempotente |
| `src/lib/alert-actions.ts` | Server action |
| `src/components/AlertMarkFalsePositiveButton.tsx` | CTA |
| `src/app/org/[orgId]/avisos/page.tsx` | Rótulo + botão |
| `tests/alert-false-positive.test.ts` + `tests/alerts-internal.test.ts` | Helper + idempotência/isolamento |

## Verificações (versão do stamp)

- `npx prisma migrate deploy` — OK (migration 049)
- `npx vitest run tests/alert-false-positive.test.ts tests/alerts-internal.test.ts` — OK (**6**)
- `npx tsc --noEmit` — OK

## Parecer QA — APROVADO

Idempotência (preserva horário); listagem permanece; `readAt` preservado; isolamento membership/titularidade.

## Parecer SegInfo — APROVADO

Membership + ownership; cross-org/outsider rejeitado; autenticado/`noindex`; sem rede.

## Stamp SHA

`c5ea063` — preenchido no commit de entrega.

## Fila

**4** candidatas (reposta no GO; acima do limiar ≤3). Sucessor condicional: filtro da linha do tempo por tipo (elegível, **sem GO**).
