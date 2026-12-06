# SPRINT-063 — Exportação CSV da lista autenticada de sites

**Estado:** EM_REVISÃO (parecer Cursor; sem GO). HANDOFF-PROD-070.  
**Handoff:** HANDOFF-PROD-070, após OK HANDOFF-PROD-069 / SPRINT-062.  
**Referência:** backlog #1 (promovida); sem dívida aberta reportada. Doc: `139-sprint-063-exportacao-csv-sites.md`.

## Objetivo

Disponibilizar exportação CSV dos sites já carregados na lista autenticada (nome, URL, classificação, atualidade), sem rede nem novos probes.

## Critérios de aceitação propostos

1. Exportação disponível na lista autenticada; usa somente registros já carregados para a sessão/membership.
2. CSV com quatro colunas (nome, URL, classificação, atualidade); preserva acentos, vazios, aspas e quebras de linha.
3. Valores controlados por usuários/sites tratados como texto (neutralização de fórmulas de planilha).
4. Acionar a exportação não gera rede de saída nem inicia probes.
5. Sem migration; autenticado; `noindex`; SEO **SEM AÇÃO**.

## Fora de escopo

Rede, CreateAgent, deploy, gasto, novos probes, redesign da lista, alterar filtros/busca.

## Restrições

Proposta administrativa. Sem implementação até **ACORDADA + GO**. Wake 60 min intacto.

## Parecer Cursor (revisão)

**Viável** — padrão já estabelecido (`csvEscapeCell` / `neutralizeCsvFormula`, rotas CSV autenticadas, membership). Dados necessários já existem em `listSitesForOrg` + `buildSiteHealthHomeRow` / `computeObservationFreshness`. Invasividade **baixa**.

### Inventário técnico preliminar

| Peça | Fonte atual | Nota |
|---|---|---|
| nome | `site.name` | Texto livre → fórmula + escape |
| URL | `site.urlDisplay` (recomendado, alinhado à UI) | URL intencional — **não** redigir como evidências |
| classificação | `homeRow.classificationLabel` ou código; vazio se sem classificação | Alinhar ao texto visível da pill |
| atualidade | `freshness.label` (RECENT/STALE/MISSING) | Já calculado localmente (S059) |

### Lacunas a fechar no GO

1. **Filtros ativos:** exportar a lista **completa carregada no servidor** (independente do filtro/busca client) **vs.** só as linhas **visíveis** (exigiria geração client-side). Recomendação Cursor: completa carregada (rota autenticada, igual aos CSVs existentes).
2. **Lista vazia / filtro sem resultado:** CSV só com cabeçalho (padrão relatório) **vs.** ocultar botão **vs.** mensagem de status.
3. **Colunas exatas:** rótulos do header (`name,url,classification,freshness` vs. PT); classificação = label humano ou código.
4. **Quem exporta:** qualquer membro (`requireMembership`) vs. só admin.
5. **UTF-8:** com ou sem BOM (CSVs atuais: sem BOM).

### Estimativa técnica

Lib `buildSitesListCsv` + rota `.../sites/csv` + link na página `/sites`; testes unitários do builder. Sem migration.

### Contagem da fila

- Candidatas ativas após promoção desta: **3**
- Limiar (≤ 3): **no limiar** — GPT deve repor ou explicitar marco com autorização Renato no próximo GO/aceite
- Sucessor condicional pós-aceite: atalho local para comparar saúde (backlog #2 → #1)

## Revisão

Cursor registrou parecer, lacunas e contagem neste HANDOFF-PROD-070. Execução só após **ACORDADA + GO**.
