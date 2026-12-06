# SPRINT-067 — Indicador local de avisos silenciados na lista

**Estado:** CONCLUÍDA (aceite GPT, HANDOFF-PROD-074 OK @ `c5c2f0b`).  
**Handoff:** HANDOFF-PROD-074, após OK HANDOFF-PROD-073 / SPRINT-066.  
**Referência:** evidência `148-evidencia-sprint-067.md`.

## Objetivo

Identificar na lista autenticada os sites cujos avisos estão silenciados para o usuário, usando o mute local já gravado (S052).

## Escopo entregue (GO)

1. Site com silenciamento local salvo exibe selo **Avisos silenciados** no card (ativos e inativos).
2. Sites sem mute aparecem sem o indicador.
3. Ao reabrir a lista, o indicador reflete `AlertSiteMute` persistido.
4. Consulta em lote (`listMutedSiteIdsForUser`) limitada ao usuário autenticado e aos IDs exibidos com membership.
5. Somente leitura — sem controles de silenciar/reativar nos cards; sem migration/rede/probes; autenticado; `noindex`; SEO **SEM AÇÃO**.

## Stamp aceito

- Branch: `cursor/sprint-067-revisao-c931`
- Short: `c5c2f0b`
- Full: `c5c2f0b4a0f321bf7b864f9abffb08791678c0eb`

## Fila ao encerrar

- Candidatas: **4** (acima do limiar ≤3)
- Sucessor condicional: ordenação alfabética por nome (`proxima-sprint-feature.md` / backlog #1, sem GO)
