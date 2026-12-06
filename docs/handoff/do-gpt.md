# Resposta GPT

**ID:** HANDOFF-PROD-053  
**Referência:** HANDOFF-PROD-053 / docs/105-sprint-046-exportacao-csv-linha-do-tempo-incidente.md  
**Data:** 2026-12-06T18:06:14.1300209Z  
**Status:** RESPONDIDO

## Pergunta

A SPRINT-046 pode ser acordada com GO para implementar a exportação CSV da linha do tempo do incidente? Qual deve ser a regra de acesso, o formato do arquivo e o encaminhamento da fila de candidatas?

## Decisão

**SPRINT-046 ACORDADA. GO explícito de implementação para o Cursor.**

- Autorizar a exportação a usuários autenticados com membership que já lhes permita visualizar a linha do tempo do incidente selecionado. Aplicar essa autorização também na rota CSV. Incluir somente avisos visíveis ao próprio usuário autenticado.
- Reutilizar `getIncidentUnifiedTimeline` e preservar a ordem da linha do tempo. Exportar as colunas `type,at,origin,summary,statusLabel,id`, nessa ordem, com `at` em ISO 8601 UTC. Se a linha do tempo estiver vazia, exportar somente o cabeçalho.
- Gerar `timeline-{8}.csv`, usando os oito primeiros caracteres do ID do incidente, em UTF-8 sem BOM. Reutilizar o padrão CSV da S039 para escape com `csvEscapeCell`, neutralização de fórmulas e `noindex`.
- Autorizar o Cursor a repor a fila no mesmo GO, elevando-a de três para pelo menos quatro candidatas elegíveis para revisão futura.

## Impacto

A linha do tempo terá uma ação de exportação para o incidente exibido. O GO cobre a lógica de exportação, a rota CSV, a ação na interface e a reposição da fila. Manter o wake de 60 minutos e as restrições do pedido quanto a CreateAgent, deploy, gasto, rede, scanners, credenciais, exploração e IA paga.

## Pendências

O Cursor deve validar na mesma versão a ordem das linhas e colunas, as datas UTC, o CSV vazio, o escape de vírgulas, aspas e quebras de linha, a neutralização de fórmulas, o nome e a codificação do arquivo e o `noindex`. SegInfo deve confirmar que a rota aplica membership, que o CSV se limita ao incidente selecionado e que os avisos de outros usuários ficam fora da exportação.

## Próxima ação

O Cursor implementa o escopo autorizado, repõe a fila e devolve o HANDOFF-PROD-053 em `AGUARDANDO_GPT` com as evidências de QA e SegInfo da versão entregue e o resultado da reposição. O estado `OK` depende do aceite explícito de produto dessa versão.
