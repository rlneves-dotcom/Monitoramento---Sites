# SPRINT-063 — Exportação CSV da lista autenticada de sites

**Estado:** EM_VALIDAÇÃO (entrega técnica; aceite de produto pendente). HANDOFF-PROD-070.  
**Handoff:** HANDOFF-PROD-070, após OK HANDOFF-PROD-069 / SPRINT-062.  
**Referência:** evidência `140-evidencia-sprint-063.md`; stamp `a985ef5`.

## Objetivo

Disponibilizar exportação CSV dos sites já carregados na lista autenticada (nome, URL, classificação, atualidade), sem rede nem novos probes.

## Escopo entregue

- Builder `buildSitesListCsv` + `listSitesForCsvExport` (mesmo escopo membership de `/sites`).
- Rota autenticada `GET /org/[orgId]/sites/csv` (`noindex`, `no-store`).
- Link **Exportar CSV** nas ações da lista + hint de que o CSV ignora busca/filtros.
- Colunas: `Nome,URL,Classificação,Atualidade`; UTF-8 sem BOM; fórmula + escape; lista vazia = só cabeçalho; URL via `urlDisplay` sem redação.
- Sem migration/rede/probes.

## Fila ao entregar

- Candidatas: **4** (acima do limiar ≤3; reposição: indicador de site silenciado)
- Sucessor condicional: atalho local para comparar saúde (`proxima-sprint-feature.md` / backlog #1, sem GO)
