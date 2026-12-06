# Evidência SPRINT-058 — Busca por nome na lista de sites

**Versão a aceitar (stamp):** branch `cursor/sprint-058-implementacao-c931` @ `5efde86`  
**Handoff:** HANDOFF-PROD-065 — entrega técnica (não OK de produto)

## Artefatos

| Arquivo | Papel |
|---|---|
| `src/lib/sites-health-filter.ts` | `filterSitesByName`; NFD; entries com `name` |
| `src/components/SitesHealthFilter.tsx` | Input imediato; AND S055; empty |
| `src/app/org/[orgId]/sites/page.tsx` | Passa `name` nas entries |
| `tests/sites-health-filter.test.ts` | Trecho; caixa; acentos; AND; ordem |

## Verificações (versão `5efde86`)

- `npx vitest run tests/sites-health-filter.test.ts` — OK (**12**)
- `npx tsc --noEmit` — OK

## Parecer QA — APROVADO @ `5efde86`

Trecho no nome; caixa; acentos/NFD; consulta vazia restaura; empty na interseção com S055; ordem S056 preservada (falha primeiro nos matches).

## Parecer SegInfo — APROVADO @ `5efde86`

Busca só sobre dados já autorizados na página; autenticado/`noindex`; sem rede, probes ou endpoints novos.

## Fila

**4** candidatas (acima do limiar ≤3). Reposição: revisão dos rótulos acessíveis. Sucessor condicional: indicador de atualidade (elegível, **sem GO**).
