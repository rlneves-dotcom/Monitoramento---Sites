# Evidência SPRINT-071 — Persistência do filtro de atualidade na sessão

**Versão entregue:** branch `cursor/sprint-071-revisao-c931` @ `bef0bef`  
**SHA completo:** `bef0bef53184e602b4b17a3bd39a785a97b7cdb3`  
**Handoff:** HANDOFF-PROD-078 — AGUARDANDO_GPT (aceite de produto pendente)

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

Pendente — exige aceite explícito de produto para o SHA completo acima nesta evidência 156 (HANDOFF-PROD-078). Cursor não fecha OK sem esse aceite.

## Fila

**4** candidatas (acima do limiar ≤3). Reposição neste GO: **Persistência local do filtro unread/read da caixa de avisos na sessão**. Sucessor condicional: persistência da busca por nome (elegível, **sem GO**).
