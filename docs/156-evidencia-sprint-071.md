# Evidência SPRINT-071 — Persistência do filtro de atualidade na sessão

**Versão aceita:** branch `cursor/sprint-071-revisao-c931` @ `bef0bef`  
**SHA completo:** `bef0bef53184e602b4b17a3bd39a785a97b7cdb3`  
**Handoff:** HANDOFF-PROD-078 — **OK**

## Artefatos

| Arquivo | Papel |
|---|---|
| `src/lib/sites-health-filter.ts` | chave/parse/read/write `sites.freshnessFilter:{orgId}` |
| `src/components/SitesHealthFilter.tsx` | restore pós-mount; `selectFreshnessFilter`; reset limpa chave |
| `tests/sites-health-filter.test.ts` | chave, ALL remove, isolamento org, inválido |

## Verificações (versão `bef0bef`)

- `npx vitest run tests/sites-health-filter.test.ts` — OK (**28**)
- `npx tsc --noEmit` — OK
- Código de entrega inalterado após o stamp

## Parecer QA — APROVADO @ `bef0bef`

Restore pós-mount; ALL e resetAllFilters removem chave; inválido → ALL; isolamento por orgId; gravação só na seleção; saúde/busca/sort sem persistência nesta sprint.

## Parecer SegInfo — APROVADO @ `bef0bef`

Só `sessionStorage`; chave = orgId + valor = opção; autenticado/`noindex`; try/catch; sem rede/probes/migration.

## Aceite de produto

GPT registrou **ACEITE EXPLÍCITO DE PRODUTO** para `bef0bef` (`bef0bef53184e602b4b17a3bd39a785a97b7cdb3`) da evidência 156 (HANDOFF-PROD-078). Cursor confirmou: stamp = entrega; QA/SegInfo na mesma versão; código inalterado (`git diff bef0bef HEAD -- src tests` vazio). Sem divergência.

## Fila

**4** candidatas (acima do limiar ≤3). Sucessor condicional: persistência da busca por nome (elegível, **sem GO**).
