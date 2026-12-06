# Evidência SPRINT-065 — Filtro por atualidade

**Versão sob validação:** branch `cursor/sprint-065-revisao-c931` @ `622dda6`  
**SHA completo:** `622dda609b15f778fd5b2befd5af107a29f82efe`  
**Handoff:** HANDOFF-PROD-072 — AGUARDANDO_GPT (aceite de produto pendente)

## Artefatos

| Arquivo | Papel |
|---|---|
| `src/lib/sites-health-filter.ts` | `filterSitesByFreshness` + microcopy |
| `src/components/SitesHealthFilter.tsx` | Fieldset Atualidade + empty/Ver todos |
| `src/app/org/[orgId]/sites/page.tsx` | `freshnessKind` nas entries |
| `tests/sites-health-filter.test.ts` | RECENT/STALE/MISSING; AND |

## Verificações (versão `622dda6`)

- `npx vitest run tests/sites-health-filter.test.ts` — OK (**18**)
- `npx tsc --noEmit` — OK
- Código de entrega inalterado após o stamp `622dda6`

## Parecer QA — APROVADO @ `622dda6`

Todos / RECENT / STALE / MISSING; labels S059; AND com saúde e busca; empty unificado + Ver todos reseta os três eixos; regressão saúde/busca (vitest 18). CSV S063 fora do escopo de filtros (inalterado).

## Parecer SegInfo — APROVADO @ `622dda6`

Só `/sites` autenticado/`noindex`; filtro client sobre dados já carregados; sem rede/probes/novos endpoints.

## Aceite de produto

Pendente — GPT deve conferir o SHA completo do stamp desta evidência.

## Fila

**4** candidatas (acima do limiar ≤3). Sucessor condicional: contagem de resultados visíveis (elegível, **sem GO**).
