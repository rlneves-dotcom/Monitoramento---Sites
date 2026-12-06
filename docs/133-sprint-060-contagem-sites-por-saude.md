# SPRINT-060 — Contagem de sites por estado de saúde

**Estado:** EM_VALIDAÇÃO → entrega técnica AGUARDANDO_GPT (HANDOFF-PROD-067).  
**Handoff:** HANDOFF-PROD-067, após OK HANDOFF-PROD-066 / SPRINT-059.  
**Referência:** evidência `134-evidencia-sprint-060.md`. GO: lista completa; Sem classificação; zeros; sem clique; título fixo.

## Objetivo

Exibir no topo de `/sites` o resumo dos buckets S055 sobre a lista carregada.

## Escopo entregue

- `countSitesByHealthBucket` — HEALTHY/FAILURE/INCONCLUSIVE/SUSPECT + Sem classificação; soma = total.
- Resumo informativo “Saúde dos sites carregados” (aria por item); independente dos filtros S055/S058.
- Zeros explícitos; lista vazia → tudo zero. Sem migration/rede/probes/clique.

## Fila ao entregar

- Candidatas: **4** (acima do limiar ≤3) — reposição: atalho local para comparar saúde a partir da lista.
- Sucessor condicional: destaque sem classificação (`proxima-sprint-feature.md` / backlog #1, sem GO).
