# SPRINT-075 — Persistência do filtro da caixa de avisos na sessão

**Estado:** AGUARDANDO_GPT (stamp técnico; QA/SegInfo APROVADOS). HANDOFF-PROD-082.  
**Handoff:** HANDOFF-PROD-082, após OK HANDOFF-PROD-081 / SPRINT-074.  
**Referência:** evidência `164-evidencia-sprint-075.md`.

## Objetivo

Lembrar localmente o filtro de leitura da caixa de avisos (`unread` ou `read`) por organização, durante a sessão.

## Escopo entregue (GO)

1. Chave `alerts.readFilter:{orgId}` em `sessionStorage`; validação `all`|`unread`|`read`.
2. URL explícita vence (inclui `filtro=all`); ausente → restore `unread`/`read` com `router.replace` (sem histórico).
3. Todos grava remoção (`filtro=all` + remove chave); Não lidos/Lidos gravam; `siteId` fora do escopo.
4. Autenticado/`noindex`; sem migration.

## Stamp técnico (entrega)

- Branch: `cursor/sprint-075-revisao-c931`
- Short: `91ecf23`
- Full: `91ecf239bf8d40b2b2c18276bafb8374524c347f`

## Fila ao entregar

- Candidatas: **4** (acima do limiar ≤3) — reposição GO: resumo local da contagem de avisos na caixa
- Sucessor condicional: persistência do filtro de site na caixa (backlog #1, sem GO)
