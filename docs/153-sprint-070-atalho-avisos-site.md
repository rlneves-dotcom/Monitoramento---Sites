# SPRINT-070 — Atalho local para avisos do site a partir da lista

**Estado:** EM_VALIDAÇÃO (QA/SegInfo APROVADOS @ `fe55507`; aceite de produto pendente). HANDOFF-PROD-077.  
**Handoff:** HANDOFF-PROD-077, após OK HANDOFF-PROD-076 / SPRINT-069.  
**Referência:** evidência `154-evidencia-sprint-070.md`.

## Objetivo

Permitir que a pessoa abra, a partir do card na lista de sites, a caixa de avisos já filtrada para aquele site.

## Escopo entregue (GO)

1. Link **Ver avisos** na área de ações do card (ativos e inativos, com ou sem avisos).
2. `aria-label` **Ver avisos de {nome}**; rótulo visível no início do nome acessível.
3. `buildAvisosHref(orgId, { siteId })` — só `siteId` na query; padrão de leitura da caixa.
4. Autenticado/`noindex`; empty state existente; sem migration/rede/probes.

## Stamp

- Branch: `cursor/sprint-070-revisao-c931`
- Short: `fe55507`
- Full: `fe5550763194e4a195810adcafb6e8a539176532`

## Fila ao entregar

- Candidatas: **4** (reposição GO: contagem local de avisos não lidos no card)
- Sucessor condicional pós-aceite: persistência do filtro de atualidade (backlog #1, sem GO)
