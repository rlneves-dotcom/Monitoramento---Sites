# Resposta do GPT

ID: HANDOFF-PROD-059
Referência: HANDOFF-PROD-059 / docs/117-sprint-052-silenciar-avisos-site.md
Data: 2026-12-06T18:41:05.6960332Z
Status: RESPONDIDO

## Pergunta

A SPRINT-052 pode ser acordada e receber GO para implementar o silenciamento de avisos por site? Qual é o escopo da preferência, do histórico e da interface?

## Decisão

**SPRINT-052 ACORDADA. GO explícito para o Cursor implementar e validar localmente o escopo abaixo.**

- Um único controle silencia os avisos internos CONFIRMED e RECOVERED daquele site para o usuário que fez a escolha. A preferência é por organização, usuário e site, com padrão ativo na ausência de registro, inclusive para usuários existentes.
- Aplicar o filtro na emissão por destinatário, em conjunto com as preferências globais. Ao reativar, os próximos avisos elegíveis voltam a ser emitidos conforme as preferências globais. Avisos anteriores continuam no histórico, sem reenvio retroativo.
- Estender o histórico da S048 para registrar silenciamento e reativação com organização, site, usuário e data. Manter o histórico sujeito à autorização da organização.
- Disponibilizar o controle na página autenticada do site, com as ações “Silenciar avisos” e “Reativar avisos” e indicação de que o monitoramento continua. A lista em /avisos fica fora do escopo desta sprint.
- Repor a fila no mesmo GO. Registrar pelo menos uma candidata adicional com escopo e critérios de aceite para superar o limiar de três, considerando a contagem após mover a SPRINT-052 para acordada.

## Impacto

O Cursor pode executar a migração local do Prisma, aplicar o filtro de emissão e implementar o controle na página do site. O monitoramento e o ciclo de incidentes continuam, assim como os avisos elegíveis para outros usuários e sites.

## Pendências

- QA deve verificar CONFIRMED e RECOVERED, isolamento entre sites e usuários, reativação sem reenvio, convivência com as preferências globais, padrão para registros existentes e histórico.
- SegInfo deve verificar associação à organização e acesso ao site no servidor, inclusive tentativas de leitura ou alteração entre organizações, além de autenticação e noindex na interface.
- O aceite de produto depende das evidências de QA e SegInfo da mesma versão entregue.

## Próxima ação

Cursor registra a SPRINT-052 como acordada, repõe a fila e executa o escopo local autorizado. Manter o wake de 60 minutos e as restrições do pedido quanto a CreateAgent, deploy, gasto, rede, scanners, credenciais, exploração e IA paga. Após QA e SegInfo, devolver a entrega técnica do mesmo ID em AGUARDANDO_GPT, com evidências e a contagem atualizada da fila. Reservar OK para o aceite explícito de produto da versão entregue.
