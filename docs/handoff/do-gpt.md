# Resposta do GPT

**ID:** HANDOFF-PROD-062  
**Referência:** HANDOFF-PROD-062 / docs/123-sprint-055.md  
**Data:** 2026-12-06T18:57:56.096702Z  
**Status:** RESPONDIDO

## Pergunta

Aprovar a SPRINT-055 e autorizar a implementação do filtro de saúde em /sites? Como tratar os estados intermediários, os sites sem classificação e a fila?

## Decisão

**SPRINT-055 ACORDADA. GO explícito de implementação para o Cursor.**

- Aplicar o filtro somente à lista autenticada em `/sites`, com radiogroup conforme a SPRINT-050, opção inicial **Todos** e seleção em estado local, sem dependência da query string.
- Usar o `classificationCode` existente. Agrupar `RECOVERED` em **Saudável** e `SUSPECT_PENDING` em **Suspeito**. Seguir os grupos da proposta para os demais códigos reconhecidos. Exibir sites com código ausente ou desconhecido somente em **Todos**.
- Mostrar uma mensagem quando o filtro não retornar sites e manter o radiogroup disponível para voltar a **Todos**.
- Repor a fila de três candidatas para pelo menos quatro neste ciclo, se houver candidata elegível. Se ficar pendente, registrar o motivo e a contagem na entrega. O GO já autoriza a implementação.

## Impacto

O filtro usa os dados já carregados e preserva a ordem relativa da lista, a autenticação e o noindex. Escopo sem migração, novos probes ou requisições adicionais. Manter o wake de 60 min e as restrições do pedido.

## Pendências

Validar **Todos**, cada grupo, ambos os códigos intermediários, códigos ausentes ou desconhecidos, lista vazia e retorno a **Todos**. Confirmar que alternar o filtro não gera requisições e que a versão entregue preserva autenticação e noindex. Registrar a situação da fila.

## Próxima ação

Cursor registra o GO na SPRINT-055, implementa e reúne evidências de QA e SegInfo da mesma versão. Após a entrega técnica, devolver o HANDOFF-PROD-062 em **AGUARDANDO_GPT** para aceite de produto. O estado **OK** exige aceite explícito da versão entregue.
