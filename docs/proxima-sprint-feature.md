# Rascunho — recuperar contexto da caixa ao voltar do site

## Proposta (sucessora A2 após GO SPRINT-082)

**Problema e público.** Após consultar um site pelo atalho de um aviso, operadores que retornam à caixa precisam continuar a triagem com o contexto de filtros que estavam usando.

**Objetivo.** Retomar a mesma seleção de avisos ao voltar do detalhe do site para a caixa.

**Escopo.** Avaliar a restauração dos filtros de site, leitura e tipo no retorno autenticado dentro da mesma organização, usando o fluxo de navegação existente. O escopo se limita à navegação entre a caixa e o detalhe do site.

**Critérios de aceite propostos.** Ao voltar, a caixa exibe os filtros anteriores e a lista correspondente, inclusive quando vazia. A ação de limpar retorna ao estado padrão. O contexto permanece isolado por organização e o acesso ao detalhe continua sujeito às permissões existentes. O retorno funciona também por teclado.

**Dependência.** Após o aceite da SPRINT-082, verificar o comportamento de retorno na versão entregue. Levar à revisão do A1 se houver lacuna observável.

Origem da caixa de avisos: consumida como SPRINT-082 (HANDOFF-PROD-148 GO). Este arquivo é a candidata sucessora A2.

Sem número definitivo; **não constitui GO**. Aguardar promoção/revisão GPT no próximo ciclo.
