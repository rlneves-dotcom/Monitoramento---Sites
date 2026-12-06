# Evidência SPRINT-061 — Destaque sem classificação

**Versão a aceitar (stamp):** branch `cursor/sprint-061-implementacao-c931` @ `6b5a2b7`  
**SHA completo:** `6b5a2b76a2c8864326b5ad3411711ccb9a0f6642`  
**Handoff:** HANDOFF-PROD-068 — entrega técnica (não OK de produto)

## Artefatos

| Arquivo | Papel |
|---|---|
| `src/lib/sites-health-filter.ts` | `isUnclassifiedHealthCode` |
| `src/components/SiteHealthHomeSummary.tsx` | `UnclassifiedHealthBadge` |
| `src/app/org/[orgId]/sites/page.tsx` | Selo sem homeRow (+ MISSING) |
| `src/app/globals.css` | Estilo do selo |
| `tests/sites-health-filter.test.ts` | null vs códigos |

## Verificações (versão `6b5a2b7` / `6b5a2b76a2c8864326b5ad3411711ccb9a0f6642`)

- `npx vitest run tests/sites-health-filter.test.ts` — OK (**15**)
- `npx tsc --noEmit` — OK

## Parecer QA — APROVADO @ `6b5a2b7` (`6b5a2b76a2c8864326b5ad3411711ccb9a0f6642`)

Selo só com `null`; códigos conhecidos/desconhecidos não nulos sem selo; coexistência com MISSING/empty documentada na UI.

## Parecer SegInfo — APROVADO @ `6b5a2b7` (`6b5a2b76a2c8864326b5ad3411711ccb9a0f6642`)

Só `/sites` autenticado/`noindex`; dados locais; sem rede/probes.

## Fila

**4** candidatas (acima do limiar ≤3). Reposição: filtro por atualidade. Sucessor condicional: rótulos acessíveis (elegível, **sem GO**).
