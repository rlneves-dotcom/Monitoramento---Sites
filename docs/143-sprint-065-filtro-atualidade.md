# SPRINT-065 — Filtro da lista por atualidade da observação

**Estado:** EM_VALIDAÇÃO (entrega técnica; aceite de produto pendente). HANDOFF-PROD-072.  
**Handoff:** HANDOFF-PROD-072, após OK HANDOFF-PROD-071 / SPRINT-064.  
**Referência:** evidência `144-evidencia-sprint-065.md`; stamp `622dda6`.

## Objetivo

Permitir filtrar a lista autenticada pela atualidade da observação (RECENT / STALE / MISSING) já calculada localmente, sem rede nem novos probes.

## Escopo entregue

- Fonte: `freshness.kind` (S059); AND com filtro de saúde e busca.
- Fieldset “Atualidade” com “Todos” (padrão) + rótulos S059.
- Empty: “Nenhum site corresponde aos filtros” + “Ver todos” (limpa busca e restaura saúde/atualidade para Todos).
- CSV S063 permanece independente dos filtros.
- Sem migration/rede/probes.

## Fila ao entregar

- Candidatas: **4** (acima do limiar ≤3; reposição: persistência local do filtro de saúde)
- Sucessor condicional: contagem de resultados visíveis (`proxima-sprint-feature.md` / backlog #1, sem GO)
