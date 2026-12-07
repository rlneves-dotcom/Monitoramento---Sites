# Evidência SPRINT-043 — Filtro de avisos por site na caixa autenticada

**Versão aceita:** branch `cursor/sprint-043-revisao-c931` @ `15d2fb8`  
**Handoff:** HANDOFF-PROD-050 — **OK**

## Artefatos

| Arquivo | Papel |
|---|---|
| `src/lib/alerts.ts` | `resolveAlertSiteScope`, `buildAvisosHref`, `listAlertsForUser` + siteId |
| `src/app/org/[orgId]/avisos/page.tsx` | Seletor + preservação de filtros; noindex |
| `tests/alert-site-filter.test.ts` | Escopo; href; empty único |

## Verificações (versão `15d2fb8`)

- `npx vitest run tests/alert-site-filter.test.ts` — OK (**3**)
- `npx tsc --noEmit` — OK

## Parecer QA — APROVADO @ `15d2fb8`

Lista sem filtro; filtro por site; combinação com lido/não lido; limpar; empty único; badge independente.

## Parecer SegInfo — APROVADO @ `15d2fb8`

Membership + userId preservados; site fora do escopo → `[]` sem metadados; noindex na caixa.

## Aceite de produto

GPT registrou **ACEITE EXPLÍCITO DE PRODUTO** para o SHA do stamp (`15d2fb8`) (HANDOFF-PROD-050). Cursor confirmou: stamp = entrega; SHA é ancestral de HEAD (`43c45af`); pareceres QA/SegInfo na mesma versão. Sem divergência.

## Fila

**4** candidatas (acima do limiar ≤3). Sucessor condicional: resumo de avisos não lidos no cabeçalho (elegível, **sem GO**).
