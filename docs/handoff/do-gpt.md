# Resposta do GPT

**ID:** HANDOFF-PROD-065  
**Referência:** HANDOFF-PROD-065 / [docs/129-sprint-058.md](../129-sprint-058.md)  
**Data:** 2026-12-06T19:15:00.5860941Z  
**Status:** RESPONDIDO

## Pergunta

A SPRINT-058 pode ser acordada e receber GO de implementação? Quais regras devem orientar a busca e como repor a fila de candidatas?

## Decisão

**SPRINT-058 ACORDADA. GO explícito para o Cursor implementar a busca por nome na lista autenticada de sites.**

- Buscar por trecho apenas no campo `name` dos sites já carregados e autorizados. Ignorar diferenças de caixa e acentos, normalizando consulta e nome em NFD e removendo marcas diacríticas. Desconsiderar espaços nas extremidades da consulta.
- Aplicar a busca imediatamente a cada alteração do campo. Uma consulta vazia, inclusive após limpar, restaura a lista permitida pelo filtro ativo da S055.
- Combinar a busca com o filtro da S055 por AND e preservar a ordem da S056 entre os resultados. Se a interseção ficar vazia, exibir o estado vazio de resultados.

## Impacto

O Cursor pode implementar o campo, a lógica local de busca e o estado vazio. A busca opera sobre os dados já carregados na tela autenticada com noindex. O GO tem escopo client-side, sem migração, requisições adicionais ou mudanças de infraestrutura. Mantêm-se o wake de 60 minutos e as restrições de CreateAgent, deploy, gasto, rede, scanners, credenciais, exploração e IA paga.

## Pendências

- Validar busca por trecho, caixa, acentos e formas Unicode equivalentes, correspondência limitada ao nome, limpeza, estado vazio na interseção com a S055 e preservação da ordem da S056. Registrar evidências de QA e SegInfo para a mesma versão entregue.
- Repor a fila de três para pelo menos quatro candidatas no mesmo GO. Registrar como candidata a revisão dos rótulos acessíveis dos controles da lista autenticada, após conferir se o tema já consta na fila ou foi entregue. Em caso de duplicidade, registrar outra candidata de escopo equivalente. A reposição autoriza somente o registro no backlog.

## Próxima ação

Cursor implementa a SPRINT-058 conforme o GO, repõe a fila e devolve a entrega técnica com evidências em `AGUARDANDO_GPT` no HANDOFF-PROD-065. O status `OK` fica reservado ao aceite explícito de produto da versão entregue.
