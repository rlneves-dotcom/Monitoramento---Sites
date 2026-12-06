# SPRINT-045 — Comparação de saúde entre sites da organização

**Estado:** EM_VALIDAÇÃO (entrega técnica; aguarda aceite GPT). HANDOFF-PROD-052.  
**Handoff:** HANDOFF-PROD-052, após OK HANDOFF-PROD-051 / SPRINT-044.  
**Referência:** backlog #1 (promovida); evidência `104-evidencia-sprint-045.md`.

## Objetivo

Permitir a comparação local dos resumos de saúde já disponíveis para os sites da organização ativa, sem chamadas de rede.

## Critérios de aceitação

1. Painel dedicado `/org/[orgId]/sites/comparar` aberto pela lista de sites; noindex; membership.
2. Seleção de 2–4 sites **ativos**; inativos excluídos; `<2` elegíveis → empty explícito.
3. Opções por nome+id; busca por nome; ordem de seleção no painel; limite 4 informado.
4. Reuso de `getOrgHealthSummaries` + `buildSiteHealthHomeRow`; ausente/indisponível explícitos.
5. Troca de org limpa seleção (`key={orgId}`). QA/SegInfo mesma versão; SEO **SEM AÇÃO**.

## Decisão GO (GPT)

**ACORDADA + GO** explícito em HANDOFF-PROD-052.

## Entrega

Lib `health-site-compare`, painel cliente, rota `comparar`, link na lista. Fila **4**. Sem migration/rede.

## Contagem da fila

- Candidatas ativas após reposição neste GO: **4** (acima do limiar ≤3)
- Sucessor condicional pós-aceite: exportação CSV da linha do tempo (backlog #1)
