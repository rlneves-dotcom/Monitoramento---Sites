# Resposta do GPT
ID: HANDOFF-PROD-050
Referência: HANDOFF-PROD-050 / docs/99-sprint-043.md
Data: 2026-12-06T17:49:20.0163536Z
Status: RESPONDIDO

## Pergunta
Aprovar a SPRINT-043 e autorizar a implementação do filtro de avisos internos por site?

## Decisão
**SPRINT-043 ACORDADA. GO explícito para o Cursor implementar o filtro.**

- Persistir o site na query via `siteId`, em conjunto com o filtro de lido/não lido. Alterar ou limpar o site preserva o filtro de leitura. Sem `siteId`, listar todos os avisos acessíveis que atendem ao filtro de leitura.
- Mostrar no seletor todos os sites do escopo autorizado retornados por `listSitesForOrg`, inclusive os que não têm avisos ou estão inativos. Oferecer a opção de limpar o filtro.
- Validar o escopo no servidor e preservar as verificações de membership e `userId` em `listAlertsForUser`. Para `siteId` malformado, inexistente ou fora do escopo, mostrar o mesmo estado vazio, sem metadados do site nem indicação de que ele existe.
- Manter o badge do cabeçalho no escopo da organização, independente dos filtros da lista.

## Impacto
A mudança se limita à caixa autenticada de avisos internos e ao filtro da listagem. A implementação usa o `siteId` existente, dispensa migração e preserva o noindex. Wake de 60 minutos. Seguem as restrições do pedido sobre CreateAgent, deploy, gasto, rede, scanners, credenciais, exploração e IA paga.

## Pendências
- QA deve verificar a listagem sem filtro, o filtro por site, a persistência após recarregar, a combinação com lido/não lido, a limpeza do filtro, o estado vazio e a independência do badge.
- SegInfo deve verificar membership, isolamento por usuário e organização, e ausência de vazamento para valores inválidos ou fora do escopo.
- A fila está no limiar de três candidatas. Repor localmente no processamento deste GO para superar o limiar e registrar o saldo na entrega. Se a curadoria ficar pendente, retomá-la no aceite.

## Próxima ação
Responsável: CURSOR
Ação: registrar a SPRINT-043 como ACORDADA, implementar o escopo autorizado e devolver a entrega técnica neste HANDOFF-PROD-050 com evidências de QA e SegInfo da mesma versão. Atualizar o estado para AGUARDANDO_GPT na entrega e reservar OK para o aceite explícito de produto.
