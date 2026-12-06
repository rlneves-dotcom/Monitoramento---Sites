# SPRINT-043 — Filtro de avisos por site na caixa autenticada

**Estado:** EM_VALIDAÇÃO (entrega técnica; aguarda aceite GPT). HANDOFF-PROD-050.  
**Handoff:** HANDOFF-PROD-050, após OK HANDOFF-PROD-049 / SPRINT-042.  
**Referência:** backlog #1 (promovida); sem dívida aberta reportada. Doc: `99-sprint-043.md`. Evidência: `100-evidencia-sprint-043.md`.

## Objetivo

Permitir que a pessoa autenticada restrinja a lista de avisos internos da caixa a um site do seu escopo. Sem canais externos.

## Critérios de aceitação

1. Seletor com todos os sites de `listSitesForOrg` (ativos e inativos); opção de limpar.
2. Query `siteId` + `filtro` (lido/não lido) persistentes; trocar um preserva o outro.
3. Sem `siteId`: lista padrão do usuário. Site inválido/fora do escopo: mesmo empty, sem metadados.
4. Badge do cabeçalho permanece org-wide.
5. QA e SegInfo na mesma versão; SEO estratégico **SEM AÇÃO**.

## Fora de escopo

Canal externo, CreateAgent, deploy, gasto, migration, filtro do badge.

## Decisão GO (GPT)

**ACORDADA + GO** explícito em HANDOFF-PROD-050. Regras de query, seletor, empty e badge fechadas na Decisão.

## Entrega

`resolveAlertSiteScope` / `listAlertsForUser(..., { siteId })` / seletor na página `/avisos`. Sem migration. Fila reposta para **4**. Rascunho S043 `rascunho_consumido`.

## Contagem da fila

- Candidatas ativas após reposição neste GO: **4** (acima do limiar ≤3)
- Sucessor condicional pós-aceite: resumo de avisos não lidos no cabeçalho (backlog #1)
