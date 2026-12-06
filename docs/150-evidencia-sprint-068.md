# Evidência SPRINT-068 — Ordenação alfabética local

**Versão aceita:** branch `cursor/sprint-068-revisao-c931` @ `e7ff044`  
**SHA completo:** `e7ff04483fd69c80d4b19f144ba95c73d57b2696`  
**Handoff:** HANDOFF-PROD-075 — **OK**

## Artefatos

| Arquivo | Papel |
|---|---|
| `src/lib/sites-health-filter.ts` | `SITE_LIST_SORT`, microcopy, `sortSitesByNameAsc` |
| `src/components/SitesHealthFilter.tsx` | Radio **Ordenar por** Saúde/Nome; reordenação dos cards |
| `tests/sites-health-filter.test.ts` | A→Z, empate por ordem de saúde, microcopy |

## Verificações (versão `e7ff044`)

- `npx vitest run tests/sites-health-filter.test.ts` — OK (**22**)
- `npx tsc --noEmit` — OK
- Código de entrega inalterado após o stamp

## Parecer QA — APROVADO @ `e7ff044`

Default **Saúde**; alternância Saúde↔Nome; A→Z com `localeCompare("pt-BR")`; empates pela posição na ordem de saúde; filtros/busca preservados; reaplicação ao mudar filtros; preferência só na visualização (sem persistência).

## Parecer SegInfo — APROVADO @ `e7ff044`

`/sites` autenticado/`noindex`; ordenação só sobre dados já carregados; sem rede/probes/novos endpoints/migration.

## Aceite de produto

GPT registrou **ACEITE EXPLÍCITO DE PRODUTO** para `e7ff044` (`e7ff04483fd69c80d4b19f144ba95c73d57b2696`) da evidência 150 (HANDOFF-PROD-075). Cursor confirmou: stamp = entrega; QA/SegInfo na mesma versão; código inalterado (`git diff e7ff044 HEAD -- src tests` vazio). Sem divergência.

## Fila

**4** candidatas (acima do limiar ≤3). Sucessor condicional: persistência do filtro de saúde (elegível, **sem GO**).
