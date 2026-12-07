# SPRINT-056 — Ordenação da lista autenticada de sites por saúde

**Estado:** CONCLUÍDA (aceite GPT, HANDOFF-PROD-063 OK @ `5f091b2`).  
**Handoff:** HANDOFF-PROD-063, após OK HANDOFF-PROD-062 / SPRINT-055.  
**Referência:** evidência `126-evidencia-sprint-056.md`.

## Objetivo

Facilitar a identificação dos sites que precisam de atenção ao apresentar primeiro os itens com falha confirmada.

## Escopo entregue

- Helper estável `sortSitesByHealthFailureFirst` — só `CONFIRMED_FAILURE` sobe; demais na ordem original (inclui Suspeito).
- Aplicado na montagem server-side de `/sites` antes do filtro S055 (radiogroup herda a ordem).
- Sem migration, probes, rede, controles UI novos.

## Fila ao encerrar

- Candidatas: **4** (acima do limiar ≤3)
- Sucessor condicional: contagem de incidentes abertos no cabeçalho (`proxima-sprint-feature.md` / backlog #1, sem GO)
