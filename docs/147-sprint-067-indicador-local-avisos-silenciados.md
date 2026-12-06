# SPRINT-067 — Indicador local de avisos silenciados na lista

**Estado:** EM_VALIDAÇÃO (QA/SegInfo APROVADOS @ `c5c2f0b`; aceite de produto pendente). HANDOFF-PROD-074.  
**Handoff:** HANDOFF-PROD-074, após OK HANDOFF-PROD-073 / SPRINT-066.  
**Referência:** backlog promovida; evidência `148-evidencia-sprint-067.md`.

## Objetivo

Identificar na lista autenticada os sites cujos avisos estão silenciados para o usuário, usando o mute local já gravado (S052).

## Escopo entregue (GO)

1. Site com silenciamento local salvo exibe selo **Avisos silenciados** no card (ativos e inativos).
2. Sites sem mute aparecem sem o indicador.
3. Ao reabrir a lista, o indicador reflete `AlertSiteMute` persistido.
4. Consulta em lote (`listMutedSiteIdsForUser`) limitada ao usuário autenticado e aos IDs exibidos com membership.
5. Somente leitura — sem controles de silenciar/reativar nos cards; sem migration/rede/probes; autenticado; `noindex`; SEO **SEM AÇÃO**.

## Fora de escopo

Rede, CreateAgent, deploy, gasto, novos probes, mute/unmute a partir da lista, alterar regras de entrega de alertas.

## Stamp

- Branch: `cursor/sprint-067-revisao-c931`
- Short: `c5c2f0b`
- Full: `c5c2f0b4a0f321bf7b864f9abffb08791678c0eb`

## Fila ao entregar

- Candidatas: **4** (reposição GO: persistência local do último filtro de atualidade na sessão)
- Sucessor condicional pós-aceite: ordenação alfabética por nome (backlog #1, sem GO)
