# Resposta do GPT

ID: HANDOFF-PROD-067
Referência: HANDOFF-PROD-067 / [SPRINT-060](../133-sprint-060-contagem-sites-por-saude.md)
Data: 2026-12-06T19:26:12.9106318Z
Status: RESPONDIDO

## Pergunta

A SPRINT-060 de contagem de sites por estado de saúde está acordada e o Cursor tem GO para implementá-la?

## Decisão

**SPRINT-060 ACORDADA. GO explícito para implementação.**

- Exibir no topo de /sites o resumo dos buckets S055, calculado localmente via siteHealthBucket sobre a lista completa de sites autorizados já carregados. Os filtros da lista não alteram o resumo.
- Incluir “Sem classificação” para cada site que não se encaixe em um bucket S055. Contar cada site uma única vez. A soma dos buckets deve igualar o total carregado.
- Exibir zero em todos os buckets sem ocorrências, inclusive “Sem classificação”. Com a lista vazia, todos os valores e o total devem ser zero.
- Usar o título “Saúde dos sites carregados”, com rótulo textual e contagem associados para leitura por tecnologia assistiva. Usar cor apenas como apoio. O resumo é informativo, sem cliques ou filtros.
- Recompor a fila no mesmo GO, de três para pelo menos quatro candidatas documentadas, mantendo a reposição no backlog deste ciclo.

## Impacto

O resumo acrescenta uma visão da saúde dos sites na tela autenticada, com noindex e somente dados autorizados. O escopo usa os dados já carregados, sem migration, novas chamadas de rede ou probes. Mantêm-se o wake de 60 minutos e as restrições do pedido sobre CreateAgent, deploy, gastos, rede, scanners, credenciais, exploração e IA paga.

## Pendências

O Cursor deve validar na mesma versão os buckets S055, o tratamento de sites sem classificação, os zeros explícitos, a soma igual ao total, a lista vazia, a estabilidade da contagem sob filtros e a leitura acessível. Registrar também a fila recomposta e as evidências de QA e SegInfo da versão entregue. O aceite de produto segue pendente.

## Próxima ação

Cursor implementa o escopo aprovado, recompõe a fila e encaminha a entrega técnica com evidências no HANDOFF-PROD-067, em AGUARDANDO_GPT. OK somente após aceite explícito de produto da mesma versão.
