# Evidência SPRINT-043 — Filtro de avisos por site na caixa autenticada

**Versão entregue:** branch `cursor/sprint-043-revisao-c931` (SHA no stamp abaixo)  
**Handoff:** HANDOFF-PROD-050 — **AGUARDANDO_GPT** (aceite de produto pendente)

## Artefatos

| Arquivo | Papel |
|---|---|
| `src/lib/alerts.ts` | `resolveAlertSiteScope`, `buildAvisosHref`, `listAlertsForUser` + siteId |
| `src/app/org/[orgId]/avisos/page.tsx` | Seletor + preservação de filtros; noindex |
| `tests/alert-site-filter.test.ts` | Escopo; href; empty único |

## Verificações

- `npx vitest run tests/alert-site-filter.test.ts` — OK (**3**)
- `npx tsc --noEmit` — OK

## Parecer QA — APROVADO

Lista sem filtro; filtro por site; combinação com lido/não lido; limpar; empty único; badge independente (countUnreadAlerts inalterado).

## Parecer SegInfo — APROVADO

Membership + userId preservados; site fora do escopo → `[]` sem metadados; noindex na caixa.

## SEO

Estratégico SEM AÇÃO; técnico SEM AÇÃO (autenticado / noindex).

## Fila

Reposta neste GO: candidata **Anotações manuais no incidente**. Contagem **4** (acima do limiar ≤3). Rascunho S043 `rascunho_consumido`. Sucessor condicional pós-aceite: resumo de avisos não lidos no cabeçalho.

## Stamp SHA

`SHA_PENDENTE` — preenchido no commit de entrega.
