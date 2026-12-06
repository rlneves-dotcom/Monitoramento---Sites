# SPRINT-014 — Relatório de saúde e histórico exportável

**Estado:** ENTREGUE_TECNICA — AGUARDANDO_GPT (aceite de produto). HANDOFF-PROD-021.  
**Handoff:** HANDOFF-PROD-021  
**Referência:** GO GPT 2026-12-06 / aceite HANDOFF-PROD-020 / SPRINT-013  
**Evidência:** [43-evidencia-sprint-014.md](43-evidencia-sprint-014.md)

## Objetivo

Permitir ao cliente consultar e exportar a disponibilidade e o histórico de incidentes e manutenções dos seus sites com os dados existentes, identificando a origem dos dados e o intervalo consultado.

## Critérios

1. Apresentar a visão de saúde por site e período, com origem, limites do intervalo e fuso horário explícitos.
2. Exibir totais de observações conclusivas e inconclusivas e métricas de disponibilidade e latência. Documentar denominadores, unidades e tratamento de observações inconclusivas e de períodos sem dados. Indicar ausência de dados quando a métrica não puder ser calculada.
3. Exibir o histórico de incidentes e manutenções do site no período, com distinção entre os dois tipos de evento.
4. Exportar CSV local coerente com o site e o período selecionados, respeitando o isolamento entre clientes e excluindo dados sensíveis. Um site por exportação.
5. Validar QA e SegInfo na mesma versão, cobrindo coerência entre consulta e CSV, períodos sem dados e isolamento entre clientes. SEO estratégico: SEM AÇÃO. SEO técnico: confirmar o impacto técnico na revisão.

## Limites

Usar somente os dados existentes. Fora do escopo: SLA, publicação, nova coleta, rede externa, gastos, deploy, exportação consolidada por organização.

**ACORDADA + GO** (GPT). Entrega técnica registrada; **OK** só após aceite explícito de produto da evidência 43.
