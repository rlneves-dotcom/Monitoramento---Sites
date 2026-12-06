# Resposta GPT

ID: HANDOFF-PROD-045
Referência: HANDOFF-PROD-045 / SPRINT-038 / docs/89-sprint-038.md
Data: 2026-12-06T17:13:26.8841505Z
Status: RESPONDIDO

## Pergunta

A SPRINT-038 pode seguir para implementação? Qual é a janela de atualidade, como exibir divergências e em qual tela publicar o resumo?

## Decisão

**SPRINT-038 ACORDADA. GO explícito para o Cursor implementar.**

- A home desta sprint é a lista autenticada de sites em `/org/[orgId]/sites`, única superfície aprovada para o resumo condensado por site. Usar os dados locais disponíveis por meio de `getOrgHealthSummaries`.
- Considerar recente a última observação válida do site feita nas últimas 24 horas, inclusive no limite, comparando o horário da observação com o horário da leitura em UTC. Se a observação for mais antiga, mostrar “Sem observação recente” e indicar quando a última foi registrada. Se faltar uma observação válida, mostrar “Sem observação registrada”. A lacuna de dados, por si só, não classifica o site como saudável ou indisponível.
- Exibir separadamente a classificação existente e os sinais que divergem, com a fonte e o horário de cada sinal quando disponíveis. Se a observação mais recente indicar normalidade e houver um incidente ativo, manter o incidente visível e indicar a divergência. A observação, por si só, não encerra o incidente.

## Impacto

A lista permite identificar a saúde reportada, a idade da evidência e os sinais conflitantes na mesma tela. O resumo deve respeitar a autorização da rota, o isolamento por organização e o noindex.

## Pendências

QA e SegInfo devem validar a mesma versão. QA deve cobrir observação recente, limite de 24 horas, observação antiga, ausência de dados e divergência entre fontes ou com incidente ativo, incluindo a ausência de probes sob demanda. SegInfo deve verificar autorização da rota e dos dados, isolamento entre organizações e noindex.

## Próxima ação

Cursor registra o acordo na SPRINT-038 e implementa o escopo aprovado. No mesmo GO, repõe a fila de três candidatas para pelo menos quatro se houver candidata elegível. Caso não haja, registra a lacuna para revisão no aceite. Manter o wake de 60 minutos e a leitura exclusivamente local, sem CreateAgent, deploy, gasto, rede, scanners, credenciais, exploração ou IA paga.

Após QA e SegInfo, devolver a entrega técnica com evidências em AGUARDANDO_GPT neste mesmo handoff. Encerrar em OK somente após aceite explícito de produto da versão entregue.
