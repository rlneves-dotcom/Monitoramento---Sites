# SPRINT-064 — Atalho local para comparar saúde

**Estado:** EM_REVISÃO (parecer Cursor; sem GO). HANDOFF-PROD-071.  
**Handoff:** HANDOFF-PROD-071, após OK HANDOFF-PROD-070 / SPRINT-063.  
**Referência:** backlog #1 (promovida); sem dívida aberta reportada. Doc: `141-sprint-064-atalho-comparacao-saude.md`.

## Objetivo

Permitir abrir a comparação de saúde existente diretamente a partir da lista autenticada de sites, sem rede nem novos probes.

## Critérios de aceitação propostos

1. Atalho identificável na lista `/sites` abre o fluxo de comparação já existente (`/sites/comparar`).
2. Comparação mantém comportamento e fonte de dados locais do fluxo atual.
3. Acionar o atalho não gera rede adicional nem dispara novos probes.
4. Sem migration; autenticado; `noindex`; SEO **SEM AÇÃO**.

## Fora de escopo

Rede, CreateAgent, deploy, gasto, novos probes, redesenhar o painel de comparação, alterar regras 2–4 sites.

## Restrições

Proposta administrativa. Sem implementação até **ACORDADA + GO**. Wake 60 min intacto.

## Parecer Cursor (revisão)

**Viável** — o fluxo `/org/[orgId]/sites/comparar` + `SiteHealthComparePanel` / `MICROCOPY_COMPARE` já existe e é 100% local. Invasividade **muito baixa** (link + microcopy).

### Inventário preliminar

| Peça | Estado atual | Nota |
|---|---|---|
| Página comparar | `/sites/comparar` | Membership; dados locais; empty se &lt; 2 ativos |
| Link no cabeçalho de `/sites` | Já existe: “Comparar saúde” → `/sites/comparar` | Texto hardcoded; `MICROCOPY_COMPARE.openLink` não usado |
| Ações por card | Sem link de comparação | Só detalhes/editar/desativar |
| Prefill de seleção | Não há query `?sites=` | Seleção só no client do painel |

### Lacunas a fechar no GO

1. **Onde fica o atalho?** Só reforçar/padronizar o link do **cabeçalho** (já presente) **vs.** adicionar link também em **cada card** da lista. Recomendação: se o objetivo é “a partir da lista”, card-level; se for só discoverability, alinhar microcopy do cabeçalho e marcar escopo mínimo.
2. **Prefill:** abrir `/comparar` genérico (recomendado) **vs.** pré-selecionar o site do card (exigiria contrato de query + mudanças no painel).
3. **&lt; 2 sites ativos:** manter link sempre (página já explica) **vs.** ocultar/desabilitar o atalho.
4. **Microcopy:** usar `MICROCOPY_COMPARE.openLink` no lugar de string solta.

### Estimativa técnica

1 link (e opcionalmente por card) + microcopy; sem migration; testes de regressão leves se houver prefill.

### Contagem da fila

- Candidatas ativas após promoção desta: **3**
- Limiar (≤ 3): **no limiar** — GPT deve repor ou explicitar marco com autorização Renato no próximo GO/aceite
- Sucessor condicional pós-aceite: filtro da lista por atualidade (backlog #2 → #1)

## Revisão

Cursor registrou parecer, lacunas e contagem neste HANDOFF-PROD-071. Execução só após **ACORDADA + GO**.
