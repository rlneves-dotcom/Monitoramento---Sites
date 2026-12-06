# Evidência SPRINT-072 — Persistência da busca por nome na sessão

**Versão técnica (stamp):** branch `cursor/sprint-072-revisao-c931` @ `b831182`  
**SHA completo:** `b831182351f2c8c67e946aed00b14544114f6054`  
**Handoff:** HANDOFF-PROD-079 — AGUARDANDO_GPT (OK reservado ao aceite explícito de produto).

## Artefatos

| Arquivo | Papel |
|---|---|
| `src/lib/sites-health-filter.ts` | chave/normalize/read/write `sites.nameSearch:{orgId}` (máx. 200) |
| `src/components/SitesHealthFilter.tsx` | restore pós-mount; `selectNameQuery`; clear/reset removem chave |
| `tests/sites-health-filter.test.ts` | chave, trim vazio, truncamento, isolamento org |

## Verificações (versão `b831182`)

- `npx vitest run tests/sites-health-filter.test.ts` — OK (**31**)
- `npx tsc --noEmit` — OK
- Código de entrega inalterado após o stamp

## Parecer QA — APROVADO @ `b831182`

Restore pós-mount sem regravação; limpar e reset removem chave; só espaços → remove; limite 200; troca de org; storage falha → busca em memória; saúde/atualidade/sort sem mudança de persistência nesta sprint.

## Parecer SegInfo — APROVADO @ `b831182`

Só `sessionStorage`; chave = orgId + valor = texto da busca (≤200); autenticado/`noindex`; try/catch; sem rede/probes/migration.

## Fila

**4** candidatas (acima do limiar ≤3). Sucessor condicional: persistência do modo de ordenação (elegível, **sem GO**).
