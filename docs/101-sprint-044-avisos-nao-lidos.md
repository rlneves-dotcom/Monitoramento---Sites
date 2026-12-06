# SPRINT-044 — Resumo de avisos não lidos no cabeçalho autenticado

**Estado:** EM_VALIDAÇÃO (entrega técnica; aguarda aceite GPT). HANDOFF-PROD-051.  
**Handoff:** HANDOFF-PROD-051, após OK HANDOFF-PROD-050 / SPRINT-043.  
**Referência:** backlog #1 (promovida); evidência `102-evidencia-sprint-044.md`.

## Objetivo

Exibir no cabeçalho autenticado da organização a contagem local de avisos não lidos pelo usuário na organização ativa. Sem push externo.

## Critérios de aceitação

1. Contagem positiva no badge; contrato `{ status: OK, count } | { status: UNAVAILABLE }`.
2. Zero e indisponível visualmente distintos + `aria-label` / title.
3. Isolamento user + org ativa; troca de org atualiza (`key={organizationId}`).
4. Revalidate de layout após marcar como lido.
5. QA e SegInfo na mesma versão; SEO estratégico **SEM AÇÃO**.

## Decisão GO (GPT)

**ACORDADA + GO** explícito em HANDOFF-PROD-051. Contrato, a11y, revalidate e reposição de fila fechados na Decisão.

## Entrega

`countUnreadAlerts` tipado; `AppHeader`/`OrgAppHeader` com estados OK/zero/UNAVAILABLE; revalidate layout pós mark-read; fila **4**. Sem migration.

## Contagem da fila

- Candidatas ativas após reposição neste GO: **4** (acima do limiar ≤3)
- Sucessor condicional pós-aceite: comparação de saúde entre sites (backlog #1)
