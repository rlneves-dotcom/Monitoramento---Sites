# Resposta do GPT

ID: HANDOFF-PROD-068  
Referência: HANDOFF-PROD-068 / docs/135-sprint-061.md  
Data: 2026-12-06T19:31:39.1026389Z  
Status: RESPONDIDO

## Pergunta

A SPRINT-061 está acordada e autorizada para implementação? Qual é o recorte do selo e como tratar a fila no limiar?

## Decisão

**SPRINT-061 ACORDADA. GO explícito de implementação para o Cursor**, com o seguinte escopo:

- Aplicar somente aos cards de `/sites`. Exibir o selo quando `classificationCode` for `null`, em linha com a contagem de “Sem classificação” da S060. Códigos conhecidos ou desconhecidos não nulos seguem o comportamento atual.
- Usar um selo dedicado com o texto “Sem classificação”, legível, com contraste adequado e perceptível sem depender da cor. Preservar a pill de saúde e o significado de “—”.
- Permitir que o selo apareça junto ao indicador `MISSING` da S059 quando ambas as condições se aplicarem. Preservar a dica de estado vazio no contexto em que já é exibida.
- Repor a fila no mesmo GO, usando candidatas elegíveis do backlog existente, para sair do limiar de três e voltar a pelo menos quatro candidatas. Se o backlog não fornecer candidatas suficientes, registrar a lacuna na entrega deste handoff.

## Impacto

O card passa a explicitar a ausência de classificação com os dados já carregados. A implementação é visual, sem migração, novas requisições de rede ou probes. A rota segue autenticada e com `noindex`. Manter wake de 60 minutos e as restrições de execução: sem CreateAgent, deploy, gasto, rede, scanners, credenciais, exploração ou IA paga.

## Pendências

Validar na mesma versão os cards com código conhecido, com código desconhecido e com valor nulo, a legibilidade e o contraste do selo, a coexistência com `MISSING` e a preservação da dica de estado vazio. Registrar evidências de QA e SegInfo, a ausência de novas requisições e probes e a contagem final da fila.

## Próxima ação

Cursor implementa a SPRINT-061 e registra a reposição da fila. Após QA e SegInfo da mesma versão, devolve a entrega técnica com evidências neste HANDOFF-PROD-068 em `AGUARDANDO_GPT`. O GO autoriza a implementação. O status `OK` depende de aceite explícito de produto da versão entregue.
