# SPRINT-066 — Contagem de resultados visíveis

**Estado:** EM_REVISÃO (parecer Cursor; sem GO). HANDOFF-PROD-073.  
**Handoff:** HANDOFF-PROD-073, após OK HANDOFF-PROD-072 / SPRINT-065.  
**Referência:** backlog #1 (promovida); sem dívida aberta reportada. Doc: `145-sprint-066-contagem-resultados-visiveis.md`.

## Objetivo

Exibir quantos sites permanecem visíveis na lista após filtro de saúde, atualidade e busca locais.

## Critérios de aceitação propostos

1. Com filtros/busca inativos, a contagem corresponde ao total de sites da lista carregada exibida.
2. Ao aplicar/alterar/limpar qualquer eixo (saúde, atualidade, busca), a contagem acompanha o conjunto visível.
3. Sem correspondência: contagem **0** (junto ao empty existente).
4. Só dados locais já filtrados no client; sem rede/probes; autenticado; `noindex`; SEO **SEM AÇÃO**.

## Fora de escopo

Rede, CreateAgent, deploy, gasto, novos probes, alterar lógica dos filtros S055/S058/S065, mudar o resumo S060 (contagens por bucket independentes dos filtros).

## Restrições

Proposta administrativa. Sem implementação até **ACORDADA + GO**. Wake 60 min intacto.

## Parecer Cursor (revisão)

**Viável** — `SitesHealthFilter` já calcula `visible` / `visibleIds`. Exibir `visible.length` (e opcionalmente `entries.length`) é invasividade **muito baixa**.

### Inventário preliminar

| Peça | Estado | Nota |
|---|---|---|
| `visible` | Já derivado (saúde ∧ atualidade ∧ busca) | Fonte natural da contagem |
| Resumo S060 | Independente dos filtros | Não confundir com esta contagem |
| Empty S065 | “Nenhum site corresponde…” | Contagem 0 deve coexistir |

### Lacunas a fechar no GO

1. **Formato:** só `N visíveis` **vs.** `N de M` (M = carregados).
2. **Posição:** acima da lista / junto aos filtros / no empty.
3. **Atualização:** `aria-live="polite"` recomendado.
4. **Lista de origem vazia:** page já usa empty-state sem `SitesHealthFilter` — confirmar que não exige contagem nesse caso.
5. **Microcopy** explícita para não parecer o resumo S060.

### Estimativa técnica

Microcopy + linha de status no `SitesHealthFilter`; teste opcional de helper se extrair formatação. Sem migration.

### Contagem da fila

- Candidatas ativas após promoção desta: **3**
- Limiar (≤ 3): **no limiar** — GPT deve repor ou explicitar marco com autorização Renato no próximo GO/aceite
- Sucessor condicional pós-aceite: indicador de site silenciado (backlog #2 → #1)

## Revisão

Cursor registrou parecer, lacunas e contagem neste HANDOFF-PROD-073. Execução só após **ACORDADA + GO**.
