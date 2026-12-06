# SPRINT-060 — Contagem de sites por estado de saúde

**Estado:** EM_REVISÃO (parecer Cursor; sem GO). HANDOFF-PROD-067.  
**Handoff:** HANDOFF-PROD-067, após OK HANDOFF-PROD-066 / SPRINT-059.  
**Referência:** backlog #1 (promovida); sem dívida aberta reportada. Doc: `133-sprint-060-contagem-sites-por-saude.md`.

## Objetivo

Exibir no topo da lista a contagem de sites em cada bucket de saúde (S055), calculada localmente sobre a lista já carregada.

## Critérios de aceitação propostos

1. Reutilizar classificação S055; cada site contribui uma vez ao seu bucket.
2. Exibir contagens (incluindo zero); lista vazia → todos zero.
3. Soma das contagens = número de sites na lista carregada; atualizar quando a lista mudar.
4. Sem rede/probes; membership; `noindex`; SEO **SEM AÇÃO**.

## Fora de escopo

Rede, CreateAgent, deploy, gasto, novos probes, alterar buckets S055, alterar filtro/busca além de coexistência.

## Restrições

Proposta administrativa. Sem implementação até **ACORDADA + GO**. Wake 60 min intacto.

## Parecer Cursor (revisão)

**Viável** sobre `siteHealthBucket` / entries já passadas a `SitesHealthFilter` em `/sites`.

| Base | Conteúdo |
|---|---|
| Buckets | HEALTHY, FAILURE, INCONCLUSIVE, SUSPECT (`siteHealthBucket`) |
| Sem classificação | `null` (só em Todos no filtro S055) |
| Dados | Entries da lista carregada (já com `classificationCode`) |

### Escopo sugerido no GO

- Helper puro `countSitesByHealthBucket(entries)` → contagens por bucket (+ sem classificação, se necessário para a soma).
- Resumo no topo de `/sites` (acima ou junto ao radiogroup); zeros explícitos.
- Sem migration; sem fetch.

### Lacunas a fechar no GO

1. **Sem classificação:** bucket explícito “Sem classificação” para a soma fechar (recomendado) vs. omitir e relaxar a regra da soma.
2. **Base da contagem:** lista carregada completa (recomendado) vs. após filtro S055/busca S058.
3. **Interação:** clicar na contagem aplica o filtro S055? (fora do mínimo se não for GO).
4. **Microcopy / a11y:** `aria` do resumo.

### Estimativa técnica

Invasividade **baixa**: helper + markup no topo da lista.

### Contagem da fila

- Candidatas ativas após promoção desta: **3**
- Limiar (≤ 3): **no limiar** — GPT deve repor ou explicitar marco com autorização Renato no próximo GO/aceite
- Sucessor condicional pós-aceite: destaque sem classificação (backlog #2 → #1)

## Revisão

Cursor registrou parecer (buckets S055; lacuna do `null` para soma), lacunas e contagem neste HANDOFF-PROD-067. Execução só após **ACORDADA + GO**.
