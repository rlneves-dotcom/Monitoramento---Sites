# SPRINT-074 — Contagem local de avisos não lidos no card do site

**Estado:** AGUARDANDO_GPT (stamp técnico; QA/SegInfo APROVADOS). HANDOFF-PROD-081.  
**Handoff:** HANDOFF-PROD-081, após OK HANDOFF-PROD-080 / SPRINT-073.  
**Referência:** evidência `162-evidencia-sprint-074.md`.

## Objetivo

Exibir no card de cada site a contagem de avisos não lidos, calculada com os dados disponíveis localmente.

## Escopo entregue (GO)

1. Batch `countUnreadAlertsBySiteIds` — `groupBy siteId` com `readAt: null`; membership; só sites da org/usuário.
2. Indicador em cards ativos e inativos; oculto se zero; `formatUnreadBadgeCount` / `UNREAD_BADGE_CAP` (`99+`); `aria-label` via `unreadBadgeAriaLabel`.
3. Mute não zera avisos existentes; atualização por navegação/revalidação (sem push).
4. Autenticado/`noindex`; sem migration.

## Stamp técnico (entrega)

- Branch: `cursor/sprint-074-revisao-c931`
- Short: `62ed421`
- Full: `62ed42109539a05da2124379d5b0cf66937487f6`

## Fila ao entregar

- Candidatas: **4** (acima do limiar ≤3) — reposição GO: atalho local para preferências de avisos a partir da caixa
- Sucessor condicional: persistência do filtro unread/read da caixa (backlog #1, sem GO)
