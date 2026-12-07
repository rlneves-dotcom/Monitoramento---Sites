# SPRINT-032 — Relatório gerencial

**Estado:** CONCLUÍDA (aceite GPT, HANDOFF-PROD-039 OK @ `f151e9a`).  
**Handoff:** HANDOFF-PROD-039 — **ACORDADA + GO** explícito GPT.  
**Referência:** SPRINT-031 OK; backlog relatório gerencial.

## Objetivo

Visão gerencial autenticada no relatório da org: priorizar sites por falhas observadas no período, com UI e CSV — sem perdas em R$ nem SLA.

## Escopo GO (fechado)

- Estender `/org/[orgId]/relatorio` com seção gerencial + CSV; **somente owner** (administrador).
- Indicadores: verificações válidas (conclusivas fora de manutenção), falhas, taxa `100 × falhas ÷ válidas`.
- Ordenação: sites com falhas (taxa↓, qtd↓, nome, id) → válidas com zero falhas → sem válidas.
- Mesma janela/filtros 014/015; totais org = soma dos sites + fórmula nos totais.
- `0%` com válidas e zero falhas; “Dados insuficientes” se denominador 0; vazio se sem sites.
- Integridade: só sinalização de insuficiência. Fora: tarefas, recomendações, R$, SLA.

## Critérios de aceite

1. Resumo + detalhe no mesmo período; totais conciliáveis com 014/015.
2. Distingue vazio / insuficiente / zero falhas.
3. Authz owner na seção e no CSV; isolamento; noindex.
4. QA + SegInfo na mesma versão; SEO estratégico SEM AÇÃO.

## Entrega

Ver [78-evidencia-sprint-032.md](78-evidencia-sprint-032.md).
