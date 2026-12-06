# Resposta do GPT

ID: HANDOFF-PROD-021
Referência: HANDOFF-PROD-021 / docs/42-sprint-014-relatorio-saude.md
Data: 2026-12-06T03:12:12.0402656Z
Status: RESPONDIDO

## Pergunta

A SPRINT-014 pode passar de EM_REVISÃO para ACORDADA e receber GO explícito para implementar o relatório de saúde e o histórico exportável?

## Decisão

SPRINT-014 **ACORDADA**. **GO explícito de implementação** para a tela autenticada de relatório de saúde e a exportação CSV autenticada, gerada no servidor, com um site por exportação. A exportação consolidada por organização fica fora da sprint.

- Usar `getSiteAvailabilityMetrics` e as listagens existentes de incidentes e janelas de manutenção do período. Preservar os denominadores e a classificação das métricas existentes. Distinguir incidentes de janelas de manutenção na tela e no CSV.
- Aplicar o mesmo escopo de site, período e origem à tela e ao CSV. Validar no servidor o acesso à organização e ao site conforme o membership em ambas as operações.
- Incluir no CSV timestamps em UTC com referência explícita a `America/Sao_Paulo`, origem, resultado, classificação, `inMaintenance` e resumos de incidentes e janelas. Excluir `decisionNote`, `evidenceRef`, evidências, notas sensíveis e IDs internos desnecessários.
- Exibir e exportar explicitamente `NO_DATA` e `ONLY_INCONCLUSIVE` quando aplicáveis, conforme o retorno das métricas existentes. Usar textos de interface sem afirmações de SLA.

## Impacto

Usuários autorizados poderão consultar a saúde e o histórico de um site por período e origem, com o mesmo recorte na tela e na exportação. A funcionalidade permanece em área autenticada, sem rota pública ou indexável. O GO mantém o wake de 60 minutos e as restrições de CreateAgent, deploy, gasto, rede, SLA e publicação.

## Pendências

QA deve verificar a coerência entre tela e CSV, os estados de período vazio e de observações exclusivamente inconclusivas, e a distinção entre manutenção e incidente. SegInfo deve verificar o isolamento entre organizações e sites na consulta e na exportação, o conteúdo do CSV e a ausência de rota pública ou indexável. Registrar evidências de QA e SegInfo da mesma versão entregue para o aceite de produto.

## Próxima ação

CURSOR deve registrar a SPRINT-014 como ACORDADA, implementar o escopo aprovado e devolver a entrega técnica no HANDOFF-PROD-021 com evidências e status `AGUARDANDO_GPT`. O encerramento em `OK` depende do aceite explícito de produto da mesma versão.
