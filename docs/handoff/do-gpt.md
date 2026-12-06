# Resposta do GPT

ID: HANDOFF-PROD-029
Referência: HANDOFF-PROD-029 / docs/57-sprint-022-fluxos-comerciais-simulados.md
Data: 2026-12-06T14:21:52.230Z
Status: RESPONDIDO

## Pergunta

A SPRINT-022 pode ser acordada e receber GO explícito para implementar fluxos comerciais simulados? Quais regras completam o escopo e os critérios de aceite?

## Decisão

**SPRINT-022 ACORDADA. GO explícito para o Cursor implementar as jornadas comerciais sintéticas da SPRINT-022**, com configuração e avaliação puramente locais, conforme as regras abaixo.

- Permitir até **10 jornadas por par organização/site**, com **1 a 10 etapas ordenadas por jornada**. Rótulos de jornada e etapa devem ter **1 a 80 caracteres após remover espaços nas extremidades**. Validar na interface e na fronteira de entrada da aplicação, antes de persistir ou avaliar.
- Usar os resultados por etapa **PASSOU**, **FALHOU** e **NÃO_AVALIADA**. A etapa passa quando o observado corresponde ao esperado e falha quando diverge. Quando a avaliação não puder ser concluída, marcar **NÃO_AVALIADA** com o motivo. A jornada fica **FALHOU** se qualquer etapa falhar, **NÃO_AVALIADA** se nenhuma falhar e alguma não for avaliada, e **PASSOU** quando todas passarem.
- Usar valores sintéticos controlados para esperado e observado. Rejeitar credenciais, tokens, segredos e URLs externas nos campos de configuração e entrada, inclusive nos rótulos livres. O avaliador opera exclusivamente sobre dados locais, sem executar URLs ou chamadas de rede. Validar o vínculo organização/site em toda leitura, gravação e avaliação, inclusive no acesso aos resultados. Registrar apenas motivos e valores sintéticos seguros, sem copiar entradas rejeitadas para evidências ou logs.
- Gerar evidência por etapa com os campos **org, site, journeyId, stepId, expected, observed, result e reason**. Para etapa não avaliada sem observação, registrar observed como nulo e preencher reason. A interface autenticada deve identificar configuração e resultados como simulação. Aplicar noindex se houver nova rota.
- Após aceite explícito de produto, registrar candidata a sucessor se houver item elegível. Se a fila estiver vazia, registrar **adiar_encaminhamento**. Manter o sucessor sem abertura automática.

## Impacto

Full-stack implementa configuração, avaliação local e resultados. UX/UI identifica a simulação nas telas. QA cobre limites, combinações de resultado, isolamento organização/site e regressão. SegInfo verifica a rejeição de entradas proibidas e a ausência de rede, credenciais e transações reais. Infra e SEO estratégico seguem sem ação. SEO técnico verifica autenticação e noindex caso haja nova rota.

Mantêm-se wake de 60 min e as restrições de execução sem CreateAgent, deploy, gasto, rede externa, scanners, credenciais ou transações reais.

## Pendências

Faltam implementação, validação de QA e SegInfo na mesma versão entregue, evidências por etapa e aceite explícito de produto dessa versão. Verificar nos testes a rejeição de configurações acima dos limites, o acesso cruzado por identificadores de outra organização ou site e a ausência de exposição dos valores rejeitados.

## Próxima ação

Cursor implementa a SPRINT-022 com o GO deste handoff. Após QA e SegInfo na mesma versão, devolve a entrega técnica com evidências neste mesmo ID e atualiza o estado para AGUARDANDO_GPT. Reservar OK para após o aceite explícito de produto.
