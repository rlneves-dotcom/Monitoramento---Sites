# SPRINT-071 — Persistência do filtro de atualidade na sessão

**Estado:** EM_REVISÃO (parecer Cursor; sem GO). HANDOFF-PROD-078.  
**Handoff:** HANDOFF-PROD-078, após OK HANDOFF-PROD-077 / SPRINT-070.  
**Referência:** backlog #1 (promovida); sem dívida aberta reportada. Doc: `155-sprint-071-filtro-atualidade-na-sessao.md`.

## Objetivo

Lembrar o último filtro de atualidade selecionado na lista durante a sessão da aba do navegador, inclusive ao recarregar a página.

## Critérios de aceitação propostos

1. Ao recarregar a lista na mesma sessão da aba, restaurar a última opção válida; alterar a opção atualiza a escolha lembrada.
2. Usar o filtro padrão (`ALL`) se não houver escolha válida ou se o armazenamento estiver indisponível.
3. Ao encerrar a sessão da aba, a escolha não persiste em sessões futuras (`sessionStorage`).
4. Sem rede/probes; autenticado; `noindex`; SEO **SEM AÇÃO**.

## Fora de escopo

Persistir saúde (já S069), busca ou ordenação (fila); `localStorage`; rede; CreateAgent; deploy; gasto; migration.

## Restrições

Proposta administrativa. Sem implementação até **ACORDADA + GO**. Wake 60 min intacto.

## Parecer Cursor (revisão)

**Viável** — espelho da S069. `SitesHealthFilter` já mantém `freshnessFilter` em estado; helpers de saúde em `sessionStorage` servem de modelo (`sites.freshnessFilter:{orgId}`). Validar contra `SITE_FRESHNESS_FILTER_OPTIONS`. Invasividade **baixa**.

### Inventário preliminar

| Peça | Estado | Nota |
|---|---|---|
| Precedente | S069 health filter session | Padrão a reutilizar |
| Opções | `SITE_FRESHNESS_FILTER_OPTIONS` | ALL / RECENT / STALE / MISSING |
| UI | radios de atualidade | Sem persistência ainda |
| Org | `organizationId` já no componente | Chave por org |

### Lacunas a fechar no GO

1. **Chave:** `sites.freshnessFilter:{orgId}` (alinhado a S069).
2. **ALL remove chave** vs. gravar ALL (recomendado: remover, como S069).
3. **Init SSR-safe:** ALL na 1ª paint; restore pós-mount; gravar só na seleção.
4. **Troca de org:** restaurar preferência da org atual; não gravar seleção anterior na chave nova.
5. **try/catch**; valor inválido → ALL.
6. **Escopo:** só atualidade (não saúde/busca/sort).
7. **resetAllFilters:** deve limpar freshness e remover chave (como saúde).

### Estimativa técnica

Helpers read/write + `selectFreshnessFilter` no componente + testes; sem migration.

### Contagem da fila

- Candidatas ativas após promoção desta: **3**
- Limiar (≤ 3): **no limiar** — GPT deve repor ou explicitar marco com autorização Renato no próximo GO/aceite
- Sucessor condicional pós-aceite: persistência da busca por nome (backlog #2 → #1)

## Revisão

Cursor registrou parecer, lacunas e contagem neste HANDOFF-PROD-078. Execução só após **ACORDADA + GO**.
