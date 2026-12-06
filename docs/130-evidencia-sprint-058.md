# Evidência SPRINT-058 — Busca por nome na lista de sites

**Versão a aceitar (stamp):** branch `cursor/sprint-058-implementacao-c931` @ `STAMP_PENDING`  
**Handoff:** HANDOFF-PROD-065 — entrega técnica (não OK de produto)

## Artefatos

| Arquivo | Papel |
|---|---|
| `src/lib/sites-health-filter.ts` | `filterSitesByName`; NFD; entries com `name` |
| `src/components/SitesHealthFilter.tsx` | Input imediato; AND S055; empty |
| `src/app/org/[orgId]/sites/page.tsx` | Passa `name` nas entries |
| `tests/sites-health-filter.test.ts` | Trecho; caixa; acentos; AND; ordem |

## Verificações

- `npx vitest run tests/sites-health-filter.test.ts` — pendente no commit
- `npx tsc --noEmit` — pendente no commit

## Parecer QA — pendente no SHA do stamp

Trecho; caixa; acentos/NFD; só nome; limpar; empty ∩ S055; ordem S056.

## Parecer SegInfo — pendente no SHA do stamp

Só dados já autorizados na página; autenticado/`noindex`; sem rede.

## Fila

**4** candidatas (acima do limiar ≤3). Sucessor condicional: indicador de atualidade (elegível, **sem GO**).
