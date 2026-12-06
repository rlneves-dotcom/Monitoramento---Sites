# SPRINT-071 — Persistência do filtro de atualidade na sessão

**Estado:** EM_VALIDAÇÃO (QA/SegInfo APROVADOS @ `bef0bef`; aceite de produto pendente). HANDOFF-PROD-078.  
**Handoff:** HANDOFF-PROD-078, após OK HANDOFF-PROD-077 / SPRINT-070.  
**Referência:** evidência `156-evidencia-sprint-071.md`.

## Objetivo

Lembrar o último filtro de atualidade selecionado na lista durante a sessão da aba do navegador, inclusive ao recarregar a página.

## Escopo entregue (GO)

1. Chave `sites.freshnessFilter:{orgId}` em `sessionStorage`; sem orgId → ALL sem acessar storage.
2. SSR/1ª paint em ALL; restore silencioso pós-mount; gravação só na seleção; restauração não escreve.
3. Validação contra `SITE_FRESHNESS_FILTER_OPTIONS`; ausente/inválido/falha → ALL; ALL e `resetAllFilters` removem a chave; try/catch.
4. Troca de org restaura só a preferência da org destino; só atualidade; autenticado/`noindex`.

## Stamp

- Branch: `cursor/sprint-071-revisao-c931`
- Short: `bef0bef`
- Full: `bef0bef53184e602b4b17a3bd39a785a97b7cdb3`

## Fila ao entregar

- Candidatas: **4** (reposição GO: persistência do filtro unread/read da caixa de avisos)
- Sucessor condicional pós-aceite: persistência da busca por nome (backlog #1, sem GO)
