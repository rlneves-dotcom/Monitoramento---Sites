# SPRINT-065 — Filtro da lista por atualidade da observação

**Estado:** EM_REVISÃO (parecer Cursor; sem GO). HANDOFF-PROD-072.  
**Handoff:** HANDOFF-PROD-072, após OK HANDOFF-PROD-071 / SPRINT-064.  
**Referência:** backlog #1 (promovida); sem dívida aberta reportada. Doc: `143-sprint-065-filtro-atualidade.md`.

## Objetivo

Permitir filtrar a lista autenticada pela atualidade da observação (RECENT / STALE / MISSING) já calculada localmente, sem rede nem novos probes.

## Critérios de aceitação propostos

1. Ao abrir a lista ou limpar o filtro de atualidade, todos os itens que passam pelos demais filtros (saúde/busca) ficam visíveis.
2. Ao selecionar RECENT, STALE ou MISSING, a lista exibe apenas itens com esse estado de atualidade.
3. Sem resultados: mensagem de empty específica (ou reutilizar padrão existente).
4. Operação só sobre dados já carregados; sem rede/probes; autenticado; `noindex`; SEO **SEM AÇÃO**.

## Fora de escopo

Rede, CreateAgent, deploy, gasto, novos probes, alterar limiar 24h da S059, redesign amplo.

## Restrições

Proposta administrativa. Sem implementação até **ACORDADA + GO**. Wake 60 min intacto.

## Parecer Cursor (revisão)

**Viável** — `computeObservationFreshness` / badges S059 já produzem RECENT/STALE/MISSING. O client `SitesHealthFilter` já combina filtro de saúde + busca; falta estender entries com `freshnessKind` e um segundo controle (fieldset/radios) em AND. Invasividade **baixa**.

### Inventário preliminar

| Peça | Estado | Nota |
|---|---|---|
| Freshness | S059 em cards | Labels em `MICROCOPY_HEALTH_HOME` |
| Entries do filtro | `siteId`, `classificationCode`, `name` | Sem `freshnessKind` ainda |
| Combinação | saúde → busca | Atualidade deve entrar na cadeia (AND) |
| Empty | saúde / busca | Precisa mensagem para atualidade |

### Correção sugerida no texto da proposta

A frase “A classificação existente continua sendo a fonte do filtro” parece residual do filtro de **saúde**. Para esta sprint, a **fonte do filtro de atualidade** deve ser o `freshness.kind` (S059), mantendo o filtro de classificação como eixo **independente** (AND).

### Lacunas a fechar no GO

1. **Combinação:** AND com filtro de saúde + busca (recomendado) vs. substituir algum eixo.
2. **Opção “Todos”** no eixo atualidade (recomendado, espelhando saúde).
3. **UI:** segundo fieldset com legend acessível (padrão S062) vs. select.
4. **Labels:** textos S059 (“Observação recente” / …) vs. códigos RECENT/STALE/MISSING na UI.
5. **Empty:** microcopy dedicada + “Ver todos” só limpa atualidade ou limpa todos os eixos?
6. **CSV S063:** continua exportando lista completa (independente de filtros) — confirmar que não muda.

### Estimativa técnica

Helper `filterSitesByFreshness` + estender `SiteHealthFilterEntry` + UI no `SitesHealthFilter` + testes; page passa `freshness.kind` já calculado. Sem migration.

### Contagem da fila

- Candidatas ativas após promoção desta: **3**
- Limiar (≤ 3): **no limiar** — GPT deve repor ou explicitar marco com autorização Renato no próximo GO/aceite
- Sucessor condicional pós-aceite: contagem de resultados visíveis (backlog #2 → #1)

## Revisão

Cursor registrou parecer, lacunas e contagem neste HANDOFF-PROD-072. Execução só após **ACORDADA + GO**.
