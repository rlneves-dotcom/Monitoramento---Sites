# SPRINT-070 — Atalho local para avisos do site a partir da lista

**Estado:** EM_REVISÃO (parecer Cursor; sem GO). HANDOFF-PROD-077.  
**Handoff:** HANDOFF-PROD-077, após OK HANDOFF-PROD-076 / SPRINT-069.  
**Referência:** backlog #1 (promovida); sem dívida aberta reportada. Doc: `153-sprint-070-atalho-avisos-site.md`.

## Objetivo

Permitir que a pessoa abra, a partir do card na lista de sites, a caixa de avisos já filtrada para aquele site.

## Critérios de aceitação propostos

1. O link no card abre a caixa de avisos com o filtro do site selecionado aplicado.
2. Ao selecionar um site diferente na lista, o atalho aplica o filtro correspondente ao novo site.
3. Se o site não tiver avisos, a caixa apresenta o estado vazio com o filtro aplicado.
4. O fluxo geral da caixa de avisos continua acessível. Sem rede/probes; autenticado; `noindex`; SEO **SEM AÇÃO**.

## Fora de escopo

Rede, CreateAgent, deploy, gasto, novos probes, alterar emissão de avisos, mute/unmute a partir da lista.

## Restrições

Proposta administrativa. Sem implementação até **ACORDADA + GO**. Wake 60 min intacto.

## Parecer Cursor (revisão)

**Viável** — a caixa `/org/{orgId}/avisos` já aceita `?siteId=` via `resolveAlertSiteScope` + `buildAvisosHref` (S043). Falta um `Link` no card da lista apontando para `buildAvisosHref(orgId, { siteId })`. Invasividade **baixa**.

### Inventário preliminar

| Peça | Estado | Nota |
|---|---|---|
| Filtro por site | `avisos/page.tsx` + helpers | Já funcional |
| Href builder | `buildAvisosHref` | Pronto |
| Lista `/sites` | cards com actions | Sem atalho ainda |
| Precedente UI | atalho comparar (S064) | Padrão de link secundário |

### Lacunas a fechar no GO

1. **Microcopy** do link (ex. “Avisos”, “Ver avisos”).
2. **Posição** no card: bloco `actions` vs. meta (junto ao selo mute?).
3. **Ativos e inativos:** atalho em ambos (recomendado — avisos históricos).
4. **Preservar `filtro` unread/read?** Só `siteId` (recomendado) vs. herdar query atual (não há query na lista).
5. **A11y:** texto do link claro; não depender só de ícone.

### Estimativa técnica

Um `Link` + microcopy + teste opcional de `buildAvisosHref` com siteId; sem migration.

### Contagem da fila

- Candidatas ativas após promoção desta: **3**
- Limiar (≤ 3): **no limiar** — GPT deve repor ou explicitar marco com autorização Renato no próximo GO/aceite
- Sucessor condicional pós-aceite: persistência do filtro de atualidade (backlog #2 → #1)

## Revisão

Cursor registrou parecer, lacunas e contagem neste HANDOFF-PROD-077. Execução só após **ACORDADA + GO**.
