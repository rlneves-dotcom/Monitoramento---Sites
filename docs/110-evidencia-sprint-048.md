# Evidência SPRINT-048 — Histórico de preferências de avisos

**Versão entregue:** branch `cursor/sprint-048-revisao-c931` (SHA no stamp abaixo)  
**Handoff:** HANDOFF-PROD-055 — AGUARDANDO_GPT (não OK)

## Artefatos

| Arquivo | Papel |
|---|---|
| `prisma/schema.prisma` + migration `20261206240000_sprint_048_alert_preference_change` | Modelo `AlertPreferenceChange` |
| `src/lib/alerts.ts` | Diff; set transacional; listHistory |
| `src/components/AlertPreferenceHistoryPanel.tsx` | UI do histórico |
| `src/app/org/[orgId]/avisos/page.tsx` | Seção abaixo das preferências |
| `tests/alert-preference-history.test.ts` | Diff; no-op; multi-chave; page size |

## Verificações (versão do stamp)

- `npx prisma migrate deploy` — OK (migration 048)
- `npx vitest run tests/alert-preference-history.test.ts tests/alerts-internal.test.ts` — OK (**7**)
- `npx tsc --noEmit` — OK

## Parecer QA — APROVADO

Diff de uma/várias chaves; no-op sem registro; listagem ≤50 DESC; consulta sem escrita; transação única.

## Parecer SegInfo — APROVADO

Membership; isolamento user+org; página autenticada com `noindex`; sem rede/canal externo.

## Stamp SHA

`09ccb5c` — preenchido no commit de entrega.

## Fila

**4** candidatas (reposta no GO; acima do limiar ≤3). Sucessor condicional: marcação local de falso positivo (elegível, **sem GO**).
