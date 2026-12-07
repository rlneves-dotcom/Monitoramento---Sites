# SPRINT-069 — Persistência do filtro de saúde na sessão

**Estado:** CONCLUÍDA (aceite GPT, HANDOFF-PROD-076 OK @ `4d169ae`).  
**Handoff:** HANDOFF-PROD-076, após OK HANDOFF-PROD-075 / SPRINT-068.  
**Referência:** evidência `152-evidencia-sprint-069.md`.

## Objetivo

Lembrar o último filtro de saúde escolhido na lista de sites ao recarregar ou revisitar a lista na mesma sessão da aba.

## Escopo entregue (GO)

1. Chave `sites.healthFilter:{orgId}` em `sessionStorage`; sem orgId → ALL sem acessar storage.
2. SSR/primeira renderização em ALL; restore silencioso após mount por org; gravação só na seleção do usuário.
3. Validação contra `SITE_HEALTH_FILTER_OPTIONS`; ausente/inválido/falha → ALL; ALL remove a chave; try/catch.
4. Só filtro de saúde; freshness/busca/sort fora; autenticado/`noindex`.

## Stamp aceito

- Branch: `cursor/sprint-069-revisao-c931`
- Short: `4d169ae`
- Full: `4d169ae25c2f2e9cd3dc7c92130aff781ed442d9`

## Fila ao encerrar

- Candidatas: **4** (acima do limiar ≤3)
- Sucessor condicional: atalho para avisos do site (`proxima-sprint-feature.md` / backlog #1, sem GO)
