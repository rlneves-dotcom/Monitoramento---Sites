# SPRINT-043 — Filtro de avisos por site na caixa autenticada

**Estado:** CONCLUÍDA (aceite GPT, HANDOFF-PROD-050 OK @ `15d2fb8`).  
**Handoff:** HANDOFF-PROD-050, após OK HANDOFF-PROD-049 / SPRINT-042.  
**Referência:** evidência `100-evidencia-sprint-043.md`.

## Objetivo

Permitir que a pessoa autenticada restrinja a lista de avisos internos da caixa a um site do seu escopo. Sem canais externos.

## Escopo entregue

- Query `siteId` + seletor com todos os sites de `listSitesForOrg` (ativos/inativos); limpar filtro.
- Preserva `filtro` lido/não lido; empty único fora do escopo; badge org-wide intacto.
- Sem migration; noindex na caixa.

## Fila ao encerrar

- Candidatas: **4** (acima do limiar ≤3)
- Sucessor condicional: resumo de avisos não lidos no cabeçalho (`proxima-sprint-feature.md` / backlog #1, sem GO)
