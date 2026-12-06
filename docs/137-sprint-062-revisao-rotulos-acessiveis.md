# SPRINT-062 — Revisão dos rótulos acessíveis da lista autenticada

**Estado:** EM_VALIDAÇÃO (entrega técnica; aceite de produto pendente). HANDOFF-PROD-069.  
**Handoff:** HANDOFF-PROD-069, após OK HANDOFF-PROD-068 / SPRINT-061.  
**Referência:** evidência `138-evidencia-sprint-062.md`; stamp `fedc7c1`.

## Objetivo

Facilitar a identificação dos controles de busca e filtros da lista autenticada por nomes acessíveis e legendas visíveis.

## Escopo entregue

- Inventário dos controles de filtro e busca em `/sites`.
- Grupo de saúde: nome acessível via `fieldset`+`legend` nativos; removidos `role="radiogroup"` e `aria-label` redundantes.
- Busca por nome: hint visível associado com `aria-describedby`; rótulo e nome acessível preservados.
- Botões “Limpar busca” / “Ver todos” e resumo S060: sem alteração (já adequados).
- Comportamento de filtro/busca, autenticação e `noindex` preservados. Sem migration/rede/probes.

## Critérios de aceitação

1. Cada controle revisado tem nome acessível que identifica a finalidade; com legenda visível, o nome inclui seu texto.
2. Evidência local registra controles revisados, ajustes e preservação do comportamento.
3. Sem rede/probes; membership; `noindex`; SEO **SEM AÇÃO**.

## Fora de escopo

Rede, CreateAgent, deploy, gasto, novos probes, mudar lógica de filtro/busca, redesign visual além de rótulos.

## Fila ao entregar

- Candidatas: **4** (acima do limiar ≤3; reposição: contagem de resultados visíveis)
- Sucessor condicional: exportação CSV da lista (`proxima-sprint-feature.md` / backlog #1, sem GO)
