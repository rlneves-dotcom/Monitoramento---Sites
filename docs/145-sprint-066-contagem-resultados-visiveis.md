# SPRINT-066 — Contagem de resultados visíveis

**Estado:** EM_VALIDAÇÃO (entrega técnica; aceite de produto pendente). HANDOFF-PROD-073.  
**Handoff:** HANDOFF-PROD-073, após OK HANDOFF-PROD-072 / SPRINT-065.  
**Referência:** evidência `146-evidencia-sprint-066.md`; stamp `03d3a13`.

## Objetivo

Exibir quantos sites permanecem visíveis na lista após filtro de saúde, atualidade e busca locais.

## Escopo entregue

- Contagem só `N` via `visible.length` (“1 site visível” / “N sites visíveis”, incl. zero).
- Posição: abaixo dos controles, antes da lista/empty; `aria-live="polite"` + `aria-atomic="true"`.
- Distinta do resumo S060; lista origem vazia permanece no empty-state da page (sem contagem).
- Sem migration/rede/probes.

## Fila ao entregar

- Candidatas: **4** (acima do limiar ≤3; reposição: atalho para avisos do site)
- Sucessor condicional: indicador de site silenciado (`proxima-sprint-feature.md` / backlog #1, sem GO)
