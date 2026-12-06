# SPRINT-078 — Atalho local para preferências de avisos

**Estado:** EM_REVISÃO (parecer Cursor; sem GO). HANDOFF-PROD-085.  
**Handoff:** HANDOFF-PROD-085, após OK HANDOFF-PROD-084 / SPRINT-077.  
**Referência:** backlog #1 (promovida); sem dívida aberta reportada. Doc: `169-sprint-078-atalho-preferencias-avisos.md`.

## Objetivo

Permitir que a pessoa autenticada abra as preferências de avisos a partir da caixa autenticada usando um atalho local.

## Critérios de aceitação propostos

1. Atalho com rótulo que identifique as preferências de avisos, visível na caixa autenticada (região superior / ações da página).
2. Ao acionar, leva à seção/tela de preferências pelo fluxo local existente — sem nova rota de produto se a seção já estiver na mesma página.
3. Sem requisições de rede adicionais nem novos probes; autenticado; `noindex`; SEO **SEM AÇÃO**.

## Fora de escopo

Alterar o formulário/histórico de preferências; CreateAgent; deploy; gasto; migration; rede.

## Restrições

Proposta administrativa. Sem implementação até **ACORDADA + GO**. Wake 60 min intacto.

## Parecer Cursor (revisão)

**Viável** — as preferências já residem na própria página `/org/[orgId]/avisos` (`<section aria-label="Preferências">` + `AlertPreferencesForm` + histórico). Destino natural: âncora local (ex. `id` na seção + `Link`/`href` com fragmento), não página separada. Invasividade **baixa**.

### Inventário preliminar

| Peça | Estado | Nota |
|---|---|---|
| Destino | Seção na mesma página | h2 “Preferências de avisos”; sem route dedicada (só CSV em `avisos/preferencias/csv`) |
| Cabeçalho | `page-head` + actions | Já tem link “Sites”; lugar natural para o atalho |
| Microcopy | `MICROCOPY_ALERTS` | Há `prefsSaved` / chaves de prefs; falta rótulo do atalho |
| Auth / SEO | `requireMembership` + `robots: noindex` | Intactos |

### Lacunas a fechar no GO

1. **Destino:** âncora na seção existente (recomendado) vs. qualquer outro destino — confirmar no GO.
2. **Microcopy** do atalho (ex. “Preferências de avisos”).
3. **Posição:** junto às actions do `page-head` (recomendado) vs. junto aos filtros.
4. **Fragmento/`id` estável** na seção de preferências; foco/`scroll` acessível.
5. **Não alterar** formulário, histórico, S075–S077.
6. **Sem rede/probes**; só navegação local.

### Estimativa técnica

`id` na seção + `Link` no `page-head` (+ microcopy opcional em `MICROCOPY_ALERTS`); teste de helper/rótulo se aplicável; sem migration.

### Contagem da fila

- Candidatas ativas após promoção desta: **3**
- Limiar (≤ 3): **no limiar** — GPT deve repor ou explicitar marco com autorização Renato no próximo GO/aceite
- Sucessor condicional pós-aceite: resumo local da contagem de avisos na caixa (backlog #2 → #1)

## Revisão

Cursor registrou parecer, lacunas e contagem neste HANDOFF-PROD-085. Execução só após **ACORDADA + GO**.
