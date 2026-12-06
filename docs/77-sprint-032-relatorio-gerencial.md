# SPRINT-032 — Relatório gerencial

**Estado:** EM_REVISÃO (parecer Cursor; sem GO). HANDOFF-PROD-039.  
**Handoff:** HANDOFF-PROD-039, após OK HANDOFF-PROD-038 / SPRINT-031.  
**Referência:** backlog #1; sem dívida aberta reportada.

## Objetivo

Relatório gerencial autenticado que resume saúde, disponibilidade, integridade e tarefas com **dados existentes**, ajudando a ver quais sites precisam de atenção no período — **sem estimar perdas financeiras nem SLA não comprovados**.

## Critérios de aceitação propostos

1. Resumo + detalhe por site no mesmo período; totais conciliáveis com registros de origem.
2. Distinguir período sem ocorrências vs. dados insuficientes para o indicador.
3. Cada indicador aprovado com definição, fonte e regra de cálculo documentadas.
4. Isolamento por organização; autenticação; sem rota pública indexável.
5. QA e SegInfo na mesma versão; SEO estratégico **SEM AÇÃO**; SEO técnico confirma noindex/autenticado.
6. Só dados sintéticos locais; sem rede, scanners, exploração, credenciais, deploy, IA paga ou gasto.

## Restrições

Proposta administrativa. Sem implementação até **ACORDADA + GO**. Wake 60 min intacto.

## Parecer Cursor (revisão)

**Viável** reaproveitando o núcleo já entregue:

| Base | Conteúdo |
|---|---|
| SPRINT-014 | Relatório por site (métricas, incidentes, manutenção, CSV) |
| SPRINT-015 | Exportação consolidada da org (`/org/[orgId]/relatorio`) |
| Demais | Integridade keyword, tarefas agendadas, recuperação, recomendações — candidatos a colunas se o GO autorizar |

### Escopo sugerido no GO

- **Público:** membership da org (fechar se owner-only).
- **Período:** janela explícita (horas/dias) alinhada às métricas existentes; fuso America/Sao_Paulo na exibição.
- **Indicadores mínimos:** disponibilidade (já em metrics), contagem de incidentes/recuperações, estado de saúde recente; integridade/tarefas só se fonte estável no GO.
- **Formato:** tela autenticada + opcional CSV (padrão 014/015); `robots: noindex`.
- **Microcopy:** sem perda em R$; sem SLA; “dados insuficientes” ≠ “zero ocorrências”.
- Evitar duplicar 015 sem diferencial gerencial claro (atenção/priorização).

### Lacunas a fechar no GO

1. **Diferencial vs. relatório 014/015** (o que é “gerencial” além do consolidado).
2. **Lista fechada de indicadores** e fórmulas.
3. **Fontes:** só disponibilidade vs. incluir keyword/tarefas/recomendações.
4. **Formato:** só UI, UI+CSV, ou novo recorte na página org existente.
5. **Permissão** e limites de tamanho (já há caps em export org).

### Estimativa técnica (ordem de grandeza)

Invasividade baixa–média: composição de queries existentes + UI/CSV; pouca lógica nova se o GO restringir a disponibilidade/incidentes. Sem rede/IA paga.

### Contagem da fila

- Candidatas ativas após promoção desta: **3**
- Limiar de reposição (≤ 3): **no limiar** — reposição cabe ao GPT no próximo GO/aceite
- Sucessor condicional pós-aceite: experiência de onboarding (backlog #2 → #1)

## Revisão

Cursor registrou parecer, estima e contagem neste HANDOFF-PROD-039. Execução só após **ACORDADA + GO**.
