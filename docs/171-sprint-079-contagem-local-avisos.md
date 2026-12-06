# SPRINT-079 — Contagem local de avisos na caixa autenticada

**Estado:** EM_REVISÃO (parecer Cursor; sem GO). HANDOFF-PROD-086.  
**Handoff:** HANDOFF-PROD-086, após OK HANDOFF-PROD-085 / SPRINT-078.  
**Referência:** backlog #1 (promovida); sem dívida aberta reportada. Doc: `171-sprint-079-contagem-local-avisos.md`.

## Objetivo

Exibir a quantidade de avisos no conjunto local que alimenta a listagem da caixa autenticada, considerando os filtros ativos.

## Critérios de aceitação propostos

1. Sem filtros adicionais além do padrão, a contagem corresponde a `alerts.length` da listagem local.
2. Ao aplicar/alterar/limpar filtros de leitura (S075) ou de site (S076), a contagem acompanha o conjunto resultante.
3. Conjunto vazio → contagem **0**.
4. Cálculo só com dados já carregados na página; sem rede/probes; autenticado/`noindex`; SEO **SEM AÇÃO**.

## Fora de escopo

Alterar `listAlertsForUser` / agregações do cabeçalho (badge unread S044); CreateAgent; deploy; gasto; migration.

## Restrições

Proposta administrativa. Sem implementação até **ACORDADA + GO**. Wake 60 min intacto.

## Parecer Cursor (revisão)

**Viável** — a página já resolve `alerts` via `listAlertsForUser` + `resolveAlertSiteScope` (empty → `[]`). Contagem = `alerts.length`. Precedente de microcopy: `formatVisibleSitesCount` (S066). Invasividade **baixa**.

### Inventário preliminar

| Peça | Estado | Nota |
|---|---|---|
| Lista | `alerts` na RSC | Já filtrada por `filtro` + `siteId` |
| Empty scope | `siteScope.kind === "empty"` | `alerts = []` → 0 |
| Filtros | S075/S076 | Restore/URL atualizam a lista → contagem segue |
| Badge header | S044 unread org | **Distinto** — esta sprint é contagem da listagem filtrada |

### Lacunas a fechar no GO

1. **Microcopy:** ex. “N avisos” / singular; helper estilo S066.
2. **Posição:** junto à lista (antes de `section` / após links Todos·Não lidos·Lidos) — recomendado; vs. substituir o `counter` do page-head (hoje = channelNote).
3. **empty:** exibir “0 avisos” (recomendado) vs. ocultar.
4. **a11y:** `role="status"` / `aria-live` se fizer sentido; não confundir com badge do header.
5. **Não alterar** query/`listAlertsForUser`/S075–S078.

### Estimativa técnica

Helper de rótulo + trecho JSX na página de avisos (+ teste do helper); sem migration.

### Contagem da fila

- Candidatas ativas após promoção desta: **3**
- Limiar (≤ 3): **no limiar** — GPT deve repor ou explicitar marco com autorização Renato no próximo GO/aceite
- Sucessor condicional pós-aceite: indicador local de filtro unread/read ativo (backlog #2 → #1)

## Revisão

Cursor registrou parecer, lacunas e contagem neste HANDOFF-PROD-086. Execução só após **ACORDADA + GO**.
