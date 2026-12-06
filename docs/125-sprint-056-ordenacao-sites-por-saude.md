# SPRINT-056 — Ordenação da lista autenticada de sites por saúde

**Estado:** EM_REVISÃO (parecer Cursor; sem GO). HANDOFF-PROD-063.  
**Handoff:** HANDOFF-PROD-063, após OK HANDOFF-PROD-062 / SPRINT-055.  
**Referência:** backlog #1 (promovida); sem dívida aberta reportada. Doc: `125-sprint-056-ordenacao-sites-por-saude.md`.

## Objetivo

Facilitar a identificação dos sites que precisam de atenção ao apresentar primeiro os itens cujo estado de saúde já calculado indica falha.

## Critérios de aceitação propostos

1. Em lista mista, sites em falha aparecem antes dos demais.
2. Em cada grupo, ordem relativa original preservada; vazia/unitária/sem falhas → comportamento atual.
3. Mesmos sites e estados; sem probes/rede; membership; `noindex`; SEO **SEM AÇÃO**.

## Fora de escopo

Rede, CreateAgent, deploy, gasto, novos probes, alterar o filtro S055, scanners.

## Restrições

Proposta administrativa. Sem implementação até **ACORDADA + GO**. Wake 60 min intacto.

## Parecer Cursor (revisão)

**Viável** sobre bases locais existentes:

| Base | Conteúdo |
|---|---|
| Classificação | `buildSiteHealthHomeRow` → `classificationCode` (já na lista `/sites`) |
| Falha (S055) | Bucket `FAILURE` = `CONFIRMED_FAILURE` via `siteHealthBucket` |
| Filtro | `SitesHealthFilter` preserva ordem relativa do array de entrada |

### Escopo sugerido no GO

- Helper estável `sortSitesByHealthFailureFirst(entries)` (falha primeiro; demais na ordem original).
- Aplicar na montagem da lista server-side (antes do filtro client), para que o radiogroup S055 herde a ordem.
- Sem migration; sem fetch adicional.

### Lacunas a fechar no GO

1. **Definição de falha:** só `CONFIRMED_FAILURE` (alinhado S055) ou incluir `SUSPECT_PENDING`?
2. **Ponto:** ordenar só a lista base (recomendado) vs. reordenar após cada filtro.
3. **Estabilidade:** confirmar desempate por índice original (stable sort).

### Estimativa técnica

Invasividade **muito baixa**: helper + sort no array da página; sem migration.

### Contagem da fila

- Candidatas ativas após promoção desta: **3**
- Limiar de reposição (≤ 3): **no limiar** — GPT deve repor ou explicitar marco com autorização Renato no próximo GO/aceite
- Sucessor condicional pós-aceite: contagem de incidentes abertos no cabeçalho (backlog #2 → #1)

## Revisão

Cursor registrou parecer (`classificationCode` disponível; falha = bucket S055), lacunas e contagem neste HANDOFF-PROD-063. Execução só após **ACORDADA + GO**.
