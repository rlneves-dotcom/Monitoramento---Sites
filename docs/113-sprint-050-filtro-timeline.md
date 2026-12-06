# SPRINT-050 — Filtro da linha do tempo por tipo de evento

**Estado:** EM_VALIDAÇÃO (entrega sob GO; AGUARDANDO_GPT). HANDOFF-PROD-057.  
**Handoff:** HANDOFF-PROD-057, após OK HANDOFF-PROD-056 / SPRINT-049.  
**Referência:** evidência `114-evidencia-sprint-050.md`.

## Objetivo

Permitir filtrar a linha do tempo unificada por tipo de evento na interface local, sem rede.

## Escopo entregue (GO)

- Helper puro `filterTimelineItems`; estado local (sem query string).
- Radiogroup nativo: Todos (inicial) | Observação | Evidência | Aviso; ordem preservada; empty + voltar a Todos.
- CSV S046 permanece completo sob qualquer filtro.
- Sem migration; autenticado/`noindex`.

## Fila ao entregar

- Candidatas: **4** (reposta no GO; acima do limiar ≤3)
- Sucessor condicional: resumo local de anotações (`proxima-sprint-feature.md` / backlog #1, sem GO)
