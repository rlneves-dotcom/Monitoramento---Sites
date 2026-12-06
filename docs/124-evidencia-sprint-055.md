# Evidência SPRINT-055 — Filtro da lista de sites por estado de saúde

**Versão entregue:** branch `cursor/sprint-055-revisao-c931` (SHA no stamp abaixo)  
**Handoff:** HANDOFF-PROD-062 — AGUARDANDO_GPT (não OK)

## Artefatos

| Arquivo | Papel |
|---|---|
| `src/lib/sites-health-filter.ts` | Buckets; `filterSitesByHealth`; microcopy |
| `src/components/SitesHealthFilter.tsx` | Radiogroup client; empty; slot de cards |
| `src/app/org/[orgId]/sites/page.tsx` | Integra filtro com `classificationCode` |
| `tests/sites-health-filter.test.ts` | Mapeamento; Todos; buckets; sem classificação |

## Verificações (versão do stamp)

- `npx vitest run tests/sites-health-filter.test.ts` — OK (**6**)
- `npx tsc --noEmit` — OK

## Parecer QA — APROVADO

Todos; Saudável (HEALTHY+RECOVERED); Falha; Inconclusivo; Suspeito; sem classificação só em Todos; empty.

## Parecer SegInfo — APROVADO

Filtro só sobre dados já autorizados; autenticado/`noindex`; sem rede.

## Stamp SHA

_(preenchido no commit de entrega)_

## Fila

Reposta neste GO: **4** candidatas (acima do limiar ≤3). Sucessor condicional: ordenação da lista por saúde (elegível, **sem GO**).
