# SPRINT-071 — Persistência do filtro de atualidade na sessão

**Estado:** CONCLUÍDA (aceite GPT, HANDOFF-PROD-078 OK @ `bef0bef`).  
**Handoff:** HANDOFF-PROD-078, após OK HANDOFF-PROD-077 / SPRINT-070.  
**Referência:** evidência `156-evidencia-sprint-071.md`.

## Objetivo

Lembrar o último filtro de atualidade selecionado na lista durante a sessão da aba do navegador, inclusive ao recarregar a página.

## Escopo entregue (GO)

1. Chave `sites.freshnessFilter:{orgId}` em `sessionStorage`; sem orgId → ALL sem acessar storage.
2. SSR/1ª paint em ALL; restore silencioso pós-mount; gravação só na seleção; restauração não escreve.
3. Validação contra `SITE_FRESHNESS_FILTER_OPTIONS`; ausente/inválido/falha → ALL; ALL e `resetAllFilters` removem a chave; try/catch.
4. Troca de org restaura só a preferência da org destino; só atualidade; autenticado/`noindex`.

## Stamp aceito

- Branch: `cursor/sprint-071-revisao-c931`
- Short: `bef0bef`
- Full: `bef0bef53184e602b4b17a3bd39a785a97b7cdb3`

## Fila ao encerrar

- Candidatas: **4** (acima do limiar ≤3)
- Sucessor condicional: persistência da busca por nome (`proxima-sprint-feature.md` / backlog #1, sem GO)
