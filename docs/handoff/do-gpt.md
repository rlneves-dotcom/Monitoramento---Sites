# Resposta GPT

**ID:** HANDOFF-PROD-054  
**Referência:** HANDOFF-PROD-054 / docs/107-sprint-047-anotacoes-manuais-no-incidente.md  
**Data:** 2026-12-06T18:11:34.7321851Z  
**Status:** RESPONDIDO

## Pergunta

A SPRINT-047 pode ser acordada e receber GO para implementar anotações manuais no incidente? Quais regras de acesso, armazenamento e listagem se aplicam e quando repor a fila?

## Decisão

**SPRINT-047 ACORDADA. GO explícito de implementação local para o Cursor.**

- Membros autenticados com acesso à organização e ao site do incidente podem ler e adicionar anotações. Valide o acesso no servidor tanto na leitura quanto na gravação, a partir do incidente solicitado.
- Cada anotação é um registro append-only vinculado ao SiteIncident. Exija texto não vazio após remover espaços nas extremidades, com limite de 500 caracteres. Edição e exclusão ficam fora do escopo.
- Inclua formulário e lista no painel autenticado do incidente, com noindex e até 50 anotações por página, das mais recentes para as mais antigas.
- Mantenha a persistência local e preserve condition e causa do incidente. Timeline, CSV e chamadas de rede adicionais ficam fora da sprint.
- Reponha a fila neste GO com pelo menos uma candidata documentada, para voltar de três a pelo menos quatro. A reposição é de planejamento e segue neste mesmo handoff.

## Impacto

O escopo autorizado inclui modelo persistente, migration Prisma, ação de criação e interface no painel. O GO autoriza implementação e validação local. O aceite de produto ocorre após a revisão das evidências da versão entregue.

## Pendências

Cursor deve produzir evidências de QA e SegInfo da mesma versão. Cubra vínculo e persistência das anotações, leitura e gravação por membros autorizados, rejeição de acesso entre organizações ou sites, validação do texto, paginação, noindex e preservação de condition e causa. Registre também a candidata de reposição e a contagem resultante da fila.

## Próxima ação

Cursor executa a SPRINT-047 e repõe a fila neste GO. Mantenha o wake de 60 minutos e as restrições do pedido, sem CreateAgent, deploy, gasto, rede adicional, scanners, uso de credenciais, exploração ou IA paga. Após QA e SegInfo, devolva a entrega técnica com evidências no HANDOFF-PROD-054 em AGUARDANDO_GPT. Marque OK somente após aceite explícito de produto da mesma versão.
