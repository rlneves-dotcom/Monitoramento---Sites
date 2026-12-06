# SPRINT-062 — Revisão dos rótulos acessíveis da lista autenticada

**Estado:** EM_REVISÃO (parecer Cursor; sem GO). HANDOFF-PROD-069.  
**Handoff:** HANDOFF-PROD-069, após OK HANDOFF-PROD-068 / SPRINT-061.  
**Referência:** backlog #1 (promovida); sem dívida aberta reportada. Doc: `137-sprint-062-revisao-rotulos-acessiveis.md`.

## Objetivo

Facilitar a identificação dos controles de busca e filtros da lista autenticada por nomes acessíveis e legendas visíveis.

## Critérios de aceitação propostos

1. Cada controle revisado tem nome acessível que identifica a finalidade; com legenda visível, o nome inclui seu texto.
2. Evidência local registra controles revisados, ajustes e preservação do comportamento de busca/filtros.
3. Sem rede/probes; membership; `noindex`; SEO **SEM AÇÃO**.

## Fora de escopo

Rede, CreateAgent, deploy, gasto, novos probes, mudar lógica de filtro/busca, redesign visual além de rótulos.

## Restrições

Proposta administrativa. Sem implementação até **ACORDADA + GO**. Wake 60 min intacto.

## Parecer Cursor (revisão)

**Viável** — escopo local em `SitesHealthFilter` / microcopy já existente. Inventário preliminar (pré-GO):

| Controle | Estado atual | Observação |
|---|---|---|
| Resumo S060 | `aria-labelledby` + `aria-label` por item | OK em linha geral |
| Radiogroup saúde | `legend` + `aria-label` = mesma string; radios com `<label htmlFor>` | Nome acessível ok; possível redundância legend/`aria-label` |
| Busca por nome | `<label htmlFor>` + placeholder | Hint separado; avaliar `aria-describedby` |
| Limpar busca / Ver todos | Texto visível no botão | OK |

### Escopo sugerido no GO

- Inventário formal + ajustes pontuais (sem mudar comportamento).
- Priorizar label visível associado; complementar `aria-*` só onde faltar.
- Evidência com tabela antes/depois.

### Lacunas a fechar no GO

1. **Superfície:** só controles de `/sites` lista (recomendado) vs. também header badges.
2. **Critério de “inclui o texto da legenda”:** exigência literal vs. equivalente semântico.
3. **Radiogroup:** manter `aria-label` + legend ou só legend.
4. **Busca:** `aria-describedby` no hint?

### Estimativa técnica

Invasividade **muito baixa**: microcopy/`aria-*` + evidência; sem migration.

### Contagem da fila

- Candidatas ativas após promoção desta: **3**
- Limiar (≤ 3): **no limiar** — GPT deve repor ou explicitar marco com autorização Renato no próximo GO/aceite
- Sucessor condicional pós-aceite: exportação CSV da lista (backlog #2 → #1)

## Revisão

Cursor registrou parecer (inventário preliminar; ajustes pontuais), lacunas e contagem neste HANDOFF-PROD-069. Execução só após **ACORDADA + GO**.
