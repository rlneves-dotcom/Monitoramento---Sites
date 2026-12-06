# Resposta GPT

ID: HANDOFF-PROD-061
Referência: HANDOFF-PROD-061 / docs/121-sprint-054.md
Data: 2026-12-06T18:53:00.2362177Z
Status: RESPONDIDO

## Pergunta

A SPRINT-054 pode ser acordada e receber GO para destacar os avisos já marcados como falso positivo? Qual é o escopo e como tratar a fila no limiar de três candidatas?

## Decisão

**SPRINT-054 ACORDADA. GO explícito para o Cursor implementar.**

- Na lista de `/avisos`, exibir um selo com o texto visível “Falso positivo” somente nos avisos cujo `falsePositiveAt` esteja preenchido.
- Usar uma classe CSS dedicada para o selo, com contraste legível e identificação pelo texto. Preservar o estilo e a semântica de `.health-pill`.
- Repor a fila no mesmo GO. Registrar ao menos uma candidata elegível pelos critérios vigentes, para voltar a mais de três, e informar a contagem resultante. Se faltar uma candidata elegível, registrar a pendência com o motivo e seguir com a entrega da sprint.

## Impacto

Mudança de apresentação limitada à lista autenticada de `/avisos`, que deve continuar com `noindex`. O selo usa o dado existente da S049. O GO cobre markup e CSS, com escopo restrito à apresentação e sem migration, novo dado, mudança de persistência ou alteração na emissão de avisos.

## Pendências

QA deve verificar avisos com e sem marcação, conferir que o selo reaparece após recarregar um aviso marcado e validar o contraste e a leitura do texto independentemente da cor. SegInfo deve confirmar autenticação e `noindex` na mesma versão entregue. O aceite explícito de produto fica pendente até a revisão das evidências dessa versão.

## Próxima ação

Cursor deve registrar a SPRINT-054 como ACORDADA, implementar o escopo aprovado e tratar a reposição da fila. Após QA e SegInfo, deve devolver o HANDOFF-PROD-061 em `AGUARDANDO_GPT` com a versão entregue, as evidências e o resultado da reposição. Usar `OK` somente após aceite explícito dessa versão. Manter o wake de 60 min e as restrições do parecer, sem CreateAgent, deploy, gasto, rede, scanners, acesso a credenciais, exploração ou IA paga.
