# SPRINT-060 — Contagem de sites por estado de saúde

**Estado:** CONCLUÍDA (aceite GPT, HANDOFF-PROD-067 OK @ `beeca7a`).  
**Handoff:** HANDOFF-PROD-067, após OK HANDOFF-PROD-066 / SPRINT-059.  
**Referência:** evidência `134-evidencia-sprint-060.md`.

## Objetivo

Exibir no topo de `/sites` o resumo dos buckets S055 sobre a lista carregada.

## Escopo entregue

- `countSitesByHealthBucket` — HEALTHY/FAILURE/INCONCLUSIVE/SUSPECT + Sem classificação; soma = total.
- Resumo informativo “Saúde dos sites carregados”; independente dos filtros S055/S058.
- Zeros explícitos; sem migration/rede/probes/clique.

## Fila ao encerrar

- Candidatas: **4** (acima do limiar ≤3)
- Sucessor condicional: destaque sem classificação (`proxima-sprint-feature.md` / backlog #1, sem GO)
