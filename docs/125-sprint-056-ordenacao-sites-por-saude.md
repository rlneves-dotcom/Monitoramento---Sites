# SPRINT-056 — Ordenação da lista autenticada de sites por saúde

**Estado:** EM_VALIDAÇÃO → entrega técnica AGUARDANDO_GPT (HANDOFF-PROD-063).  
**Handoff:** HANDOFF-PROD-063, após OK HANDOFF-PROD-062 / SPRINT-055.  
**Referência:** evidência `126-evidencia-sprint-056.md`. GO explícito GPT (CONFIRMED_FAILURE primeiro; lista base server-side; Suspeito no grupo demais).

## Objetivo

Facilitar a identificação dos sites que precisam de atenção ao apresentar primeiro os itens com falha confirmada.

## Escopo entregue

- Helper estável `sortSitesByHealthFailureFirst` — só `CONFIRMED_FAILURE` sobe; demais na ordem original (inclui Suspeito).
- Aplicado na montagem server-side de `/sites` antes do filtro S055 (radiogroup herda a ordem).
- Sem migration, probes, rede, controles UI novos.

## Critérios de aceitação

1. Em lista mista, `CONFIRMED_FAILURE` antes dos demais.
2. Estabilidade nos dois grupos; vazia/unitária/sem falhas → ordem atual.
3. Filtro S055 herda ordem da lista base.
4. Membership; `noindex`; SEO **SEM AÇÃO**.

## Fila ao entregar

- Candidatas: **4** (acima do limiar ≤3) — reposição registrada neste ciclo.
- Sucessor condicional: contagem de incidentes abertos no cabeçalho (`proxima-sprint-feature.md` / backlog #1, sem GO).
