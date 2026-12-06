# SPRINT-079 — Contagem local de avisos na caixa autenticada

**Estado:** CONCLUÍDA (aceite GPT, HANDOFF-PROD-086 OK @ `ee44473`).  
**Handoff:** HANDOFF-PROD-086, após OK HANDOFF-PROD-085 / SPRINT-078.  
**Referência:** evidência `172-evidencia-sprint-079.md`.

## Objetivo

Exibir a quantidade de avisos no conjunto local que alimenta a listagem da caixa autenticada, considerando os filtros ativos.

## Escopo entregue (GO)

1. Contagem imediatamente acima da lista (junto aos filtros de leitura), inclusive no vazio.
2. Microcopy: “0 avisos nos filtros atuais” / “1 aviso nos filtros atuais” / “N avisos nos filtros atuais”.
3. Só `alerts.length` da lista já filtrada (leitura + site); acompanha troca de filtros; empty → 0.
4. Distinta do badge do cabeçalho; autenticado/`noindex`; sem nova query/rede.

## Stamp aceito

- Branch: `cursor/sprint-079-revisao-c931`
- Short: `ee44473`
- Full: `ee4447384cc754e04525ffb379db9076de097e08`

## Fila ao encerrar

- Candidatas: **4** (acima do limiar ≤3)
- Sucessor condicional: indicador local de filtro unread/read ativo (`proxima-sprint-feature.md` / backlog #1, sem GO)
