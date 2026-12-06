# SPRINT-067 — Indicador local de avisos silenciados na lista

**Estado:** EM_REVISÃO (parecer Cursor; sem GO). HANDOFF-PROD-074.  
**Handoff:** HANDOFF-PROD-074, após OK HANDOFF-PROD-073 / SPRINT-066.  
**Referência:** backlog #1 (promovida); sem dívida aberta reportada. Doc: `147-sprint-067-indicador-local-avisos-silenciados.md`.

## Objetivo

Identificar na lista autenticada os sites cujos avisos estão silenciados para o usuário, usando o mute local já gravado (S052).

## Critérios de aceitação propostos

1. Site com silenciamento local salvo exibe indicador associado ao card na lista.
2. Sites sem mute (ou sem registro) aparecem sem o indicador.
3. Ao reabrir a lista, o indicador reflete o estado persistido (`AlertSiteMute`).
4. Exibição não altera o estado salvo nem o fluxo de avisos; sem rede/probes; autenticado; `noindex`; SEO **SEM AÇÃO**.

## Fora de escopo

Rede, CreateAgent, deploy, gasto, novos probes, mute/unmute a partir da lista, alterar regras de entrega de alertas.

## Restrições

Proposta administrativa. Sem implementação até **ACORDADA + GO**. Wake 60 min intacto.

## Parecer Cursor (revisão)

**Viável** — `getSiteAlertMute` / tabela `AlertSiteMute` (S052) já definem o estado por usuário+site. Falta leitura em lote na page `/sites` + selo no card. Invasividade **baixa**.

### Inventário preliminar

| Peça | Estado | Nota |
|---|---|---|
| Persistência | `AlertSiteMute` + `getSiteAlertMute` | Sem registro → não silenciado |
| UI atual | `SiteAlertMutePanel` na página do site | Lista `/sites` sem indicador |
| Microcopy | `MICROCOPY_ALERTS.siteMuteActive` | Pode encurtar para badge |

### Lacunas a fechar no GO

1. **Texto do indicador:** reutilizar `siteMuteActive` vs. rótulo curto (“Avisos silenciados”).
2. **Escopo de sites:** todos os cards (ativos+inativos) vs. só ativos.
3. **Carga:** query em lote `findMany` por org+user (recomendado) vs. N× `getSiteAlertMute`.
4. **A11y:** texto + estilo (não só cor); `aria-label` se necessário.
5. **Interação:** só leitura (recomendado) — sem botão mute na lista neste sprint.

### Estimativa técnica

Helper `listMutedSiteIdsForUser` + badge no card + teste do helper; sem migration.

### Contagem da fila

- Candidatas ativas após promoção desta: **3**
- Limiar (≤ 3): **no limiar** — GPT deve repor ou explicitar marco com autorização Renato no próximo GO/aceite
- Sucessor condicional pós-aceite: ordenação alfabética por nome (backlog #2 → #1)

## Revisão

Cursor registrou parecer, lacunas e contagem neste HANDOFF-PROD-074. Execução só após **ACORDADA + GO**.
