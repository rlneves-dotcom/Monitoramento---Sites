# SPRINT-074 — Contagem local de avisos não lidos no card do site

**Estado:** EM_REVISÃO (parecer Cursor; sem GO). HANDOFF-PROD-081.  
**Handoff:** HANDOFF-PROD-081, após OK HANDOFF-PROD-080 / SPRINT-073.  
**Referência:** backlog #1 (promovida); sem dívida aberta reportada. Doc: `161-sprint-074-contagem-local-de-avisos-nao-lidos.md`.

## Objetivo

Exibir no card de cada site a contagem de avisos não lidos, calculada com os dados disponíveis localmente.

## Critérios de aceitação propostos

1. Contagem por card = avisos do usuário na org com `readAt` null e `siteId` do card.
2. Site sem não lidos → contagem zero (apresentação a fechar no GO).
3. Após marcar leitura na caixa e voltar à lista, a contagem reflete o novo estado (reload/navegação).
4. Sem probes externos; autenticado; `noindex`; SEO **SEM AÇÃO**.

## Fora de escopo

Persistência de filtros; WebSocket/live push; migration de schema; CreateAgent; deploy; gasto; rede de probes.

## Restrições

Proposta administrativa. Sem implementação até **ACORDADA + GO**. Wake 60 min intacto.

## Parecer Cursor (revisão)

**Viável** — vínculo `InternalAlert.siteId` + `readAt` já no modelo; header já conta não lidos da org (`countUnreadAlerts`). Falta agregação **por site** na lista (espelho de `listMutedSiteIdsForUser` na `sites/page.tsx`). Invasividade **média-baixa** (uma consulta batch no render autenticado + UI no card).

### Inventário preliminar

| Peça | Estado | Nota |
|---|---|---|
| Modelo | `InternalAlert.siteId` obrigatório | Vínculo site↔aviso OK |
| Leitura | `readAt` null = não lido | Já usado na caixa/header |
| Lista | `sites/page.tsx` | Já carrega mute em batch |
| Microcopy | `unreadBadgeAriaLabel` / `formatUnreadBadgeCount` | Reutilizáveis |
| Live update | RSC | Atualiza em nova renderização, não em push |

### Lacunas a fechar no GO

1. **Fonte:** batch server (`groupBy`/`count` por `siteId` com `readAt: null`) limitado aos `siteIds` da lista; membership obrigatório.
2. **Zero:** ocultar badge quando 0 (recomendado, alinhado a muted) **ou** exibir “0” — confirmar.
3. **Cap visual:** reutilizar `UNREAD_BADGE_CAP` (99+)? 
4. **Mute:** contagem ignora preferência de mute (conta avisos existentes) **ou** zera sites silenciados? (recomendado: **contar avisos existentes**; mute não apaga unread.)
5. **Atualização:** sem polling; basta revalidação/navegação após marcar lido.
6. **A11y:** `aria-label` no indicador; não só cor.
7. **Inativos:** incluir cards inativos (como atalho S070)?

### Estimativa técnica

Helper `countUnreadAlertsBySiteIds` + badge no card + testes; sem migration.

### Contagem da fila

- Candidatas ativas após promoção desta: **3**
- Limiar (≤ 3): **no limiar** — GPT deve repor ou explicitar marco com autorização Renato no próximo GO/aceite
- Sucessor condicional pós-aceite: persistência do filtro unread/read da caixa (backlog #2 → #1)

## Revisão

Cursor registrou parecer, lacunas e contagem neste HANDOFF-PROD-081. Execução só após **ACORDADA + GO**.
