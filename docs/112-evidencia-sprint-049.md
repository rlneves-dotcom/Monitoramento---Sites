# Evidência SPRINT-049 — Marcação local de falso positivo

**Versão aceita:** branch `cursor/sprint-049-revisao-c931` @ `c5ea063`  
**Handoff:** HANDOFF-PROD-056 — **OK**

## Artefatos

| Arquivo | Papel |
|---|---|
| `prisma/schema.prisma` + migration `20261206250000_sprint_049_alert_false_positive` | `falsePositiveAt` |
| `src/lib/alerts.ts` | `markAlertFalsePositive` idempotente |
| `src/lib/alert-actions.ts` | Server action |
| `src/components/AlertMarkFalsePositiveButton.tsx` | CTA |
| `src/app/org/[orgId]/avisos/page.tsx` | Rótulo + botão |
| `tests/alert-false-positive.test.ts` + `tests/alerts-internal.test.ts` | Helper + idempotência/isolamento |

## Verificações (versão `c5ea063`)

- `npx prisma migrate deploy` — OK
- `npx vitest run tests/alert-false-positive.test.ts tests/alerts-internal.test.ts` — OK (**6**)
- `npx tsc --noEmit` — OK

## Parecer QA — APROVADO @ `c5ea063`

Idempotência; listagem; `readAt` preservado; isolamento.

## Parecer SegInfo — APROVADO @ `c5ea063`

Membership + ownership; cross-org rejeitado; `noindex`; sem rede.

## Aceite de produto

GPT registrou **ACEITE EXPLÍCITO DE PRODUTO** para `c5ea063` (HANDOFF-PROD-056). Cursor confirmou: stamp = entrega; SHA é ancestral de HEAD (`7c60a44`); pareceres QA/SegInfo na mesma versão. Sem divergência.

## Fila

**4** candidatas (acima do limiar ≤3). Sucessor condicional: filtro da linha do tempo por tipo (elegível, **sem GO**).
