# SPRINT-062 — Revisão dos rótulos acessíveis da lista autenticada

**Estado:** CONCLUÍDA (aceite GPT, HANDOFF-PROD-069 OK @ `fedc7c1`).  
**Handoff:** HANDOFF-PROD-069, após OK HANDOFF-PROD-068 / SPRINT-061.  
**Referência:** evidência `138-evidencia-sprint-062.md`.

## Objetivo

Facilitar a identificação dos controles de busca e filtros da lista autenticada por nomes acessíveis e legendas visíveis.

## Escopo entregue

- Inventário dos controles de filtro e busca em `/sites`.
- Grupo de saúde: nome acessível via `fieldset`+`legend` nativos; removidos `role="radiogroup"` e `aria-label` redundantes.
- Busca por nome: hint visível associado com `aria-describedby`; rótulo e nome acessível preservados.
- Botões “Limpar busca” / “Ver todos” e resumo S060: sem alteração (já adequados).
- Comportamento de filtro/busca, autenticação e `noindex` preservados. Sem migration/rede/probes.

## Fila ao encerrar

- Candidatas: **4** (acima do limiar ≤3)
- Sucessor condicional: exportação CSV da lista (`proxima-sprint-feature.md` / backlog #1, sem GO)
