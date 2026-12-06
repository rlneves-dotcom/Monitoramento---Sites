# SPRINT-068 — Ordenação alfabética na lista autenticada

**Estado:** EM_REVISÃO (parecer Cursor; sem GO). HANDOFF-PROD-075.  
**Handoff:** HANDOFF-PROD-075, após OK HANDOFF-PROD-074 / SPRINT-067.  
**Referência:** backlog #1 (promovida); sem dívida aberta reportada. Doc: `149-sprint-068-ordenacao-alfabetica-local.md`.

## Objetivo

Permitir que a pessoa usuária alterne entre a ordem por saúde e a ordem alfabética pelo nome dos sites já carregados na lista autenticada.

## Critérios de aceitação propostos

1. A opção por nome ordena localmente os itens já carregados, sem requisições de rede nem novos probes.
2. A opção por saúde restaura o comportamento atual de ordenação (falha confirmada primeiro).
3. Alternar a ordem preserva os itens exibidos e seus dados de saúde; filtros/busca locais continuam aplicando-se.
4. Autenticado; `noindex`; SEO **SEM AÇÃO**.

## Fora de escopo

Rede, CreateAgent, deploy, gasto, novos probes, persistência da preferência de ordenação (candidatas de sessão na fila), alterar regras de classificação.

## Restrições

Proposta administrativa. Sem implementação até **ACORDADA + GO**. Wake 60 min intacto.

## Parecer Cursor (revisão)

**Viável** — `SiteHealthFilterEntry` já carrega `name` (S058). Ordenação por saúde hoje é server-side (`sortSitesByHealthFailureFirst` em `/sites`). O filtro cliente só mostra/oculta por `siteId` e **preserva a ordem DOM** dos children. Para “por nome”, o cliente precisa **reordenar** os cards (não basta filtrar). Invasividade **baixa–média** (helper + controle de ordenação + reordenação dos children).

### Inventário preliminar

| Peça | Estado | Nota |
|---|---|---|
| Ordem atual | `sortSitesByHealthFailureFirst` na page | Baseline “por saúde” |
| Entries | `name` já no entry | Pronto para `localeCompare` |
| UI filtro | `SitesHealthFilter` | Sem controle de ordenação ainda |
| Precedente locale | `health-site-compare` usa `pt-BR` | Reutilizar convenção |

### Lacunas a fechar no GO

1. **Controle UI:** radio/fieldset “Ordenar por” (Saúde / Nome) vs. select.
2. **Direção:** só A→Z ou também Z→A neste sprint.
3. **Locale/empate:** `localeCompare("pt-BR")` + desempate estável (índice/`siteId`).
4. **Reordenação:** reordenar children no cliente quando modo=nome (filtro atual não reordena).
5. **Interação com filtros:** ordenar o conjunto já filtrado/buscado; modo saúde = ordem baseline atual.
6. **Default:** manter saúde (comportamento atual) ao abrir a lista.
7. **Persistência:** fora (fila tem candidatas de sessão).

### Estimativa técnica

`sortSitesByName` + estado de ordenação em `SitesHealthFilter` + reordenação dos children; testes do helper; sem migration.

### Contagem da fila

- Candidatas ativas após promoção desta: **3**
- Limiar (≤ 3): **no limiar** — GPT deve repor ou explicitar marco com autorização Renato no próximo GO/aceite
- Sucessor condicional pós-aceite: persistência local do último filtro de saúde (backlog #2 → #1)

## Revisão

Cursor registrou parecer, lacunas e contagem neste HANDOFF-PROD-075. Execução só após **ACORDADA + GO**.
