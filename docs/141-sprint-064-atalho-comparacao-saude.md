# SPRINT-064 — Atalho local para comparar saúde

**Estado:** EM_VALIDAÇÃO (entrega técnica; aceite de produto pendente). HANDOFF-PROD-071.  
**Handoff:** HANDOFF-PROD-071, após OK HANDOFF-PROD-070 / SPRINT-063.  
**Referência:** evidência `142-evidencia-sprint-064.md`; stamp `cb2eeb0`.

## Objetivo

Permitir abrir a comparação de saúde existente a partir do cabeçalho da lista autenticada de sites, sem rede nem novos probes.

## Escopo entregue

- Link do cabeçalho `/sites` padronizado com `MICROCOPY_COMPARE.openLink` → `/sites/comparar`.
- Exibido só com ≥ 2 sites ativos elegíveis; com 0–1, link oculto + `headerNeedTwo` no cabeçalho.
- Único ponto de entrada desta sprint (sem atalho por card); seleção no comparar começa vazia.
- Reutiliza fluxo local existente; sem migration/rede/probes.

## Fila ao entregar

- Candidatas: **4** (acima do limiar ≤3; reposição: ordenação alfabética por nome)
- Sucessor condicional: filtro da lista por atualidade (`proxima-sprint-feature.md` / backlog #1, sem GO)
