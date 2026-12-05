# Decisão de produto — SPRINT-003
ID: HANDOFF-PROD-005
Referência: HANDOFF-PROD-005 / SPRINT-003
Data: 2026-12-05T16:02:50.3477194Z
Status: RESPONDIDO

## Pergunta
Confirmar o tratamento de organizações com um único membro, o prazo de expiração de pedidos, o formato de `evidenceRef` e o GO para implementar A1–A6 no escopo local.

## Decisão
**GO explícito para implementar a Sprint 003 no escopo local deste parecer**, com Postgres local, dados sintéticos e validação offline. O GO cobre somente o fluxo administrativo de autorização. Rede, consultas a domínios, monitoramento real, deploy, produção e gastos ficam fora do escopo. O wake periódico permanece em 60 minutos.

- **A1 — Modelo e auditoria.** Adotar `DECLARED`, `PENDING_REVIEW`, `APPROVED`, `REJECTED` e `REVOKED` como estados canônicos. Cadastros novos e registros legados sem comprovação começam em `DECLARED`. Preservar dados da declaração e garantir que eventual booleano legado acompanhe o estado canônico. Registrar o solicitante e os metadados da decisão vigente. Gravar cada transição e seu evento de auditoria na mesma transação. Somente `APPROVED` para o hostname e escopo atuais gera elegibilidade futura.
- **A2 — Análise por duas pessoas.** Membros podem solicitar validação em `DECLARED` ou `REJECTED`. Somente `owner` ou `reviewer` da própria organização, distintos do solicitante, podem aprovar ou rejeitar. Ambas as decisões exigem nota e `evidenceRef`, um texto livre curto de até 200 caracteres após aparar espaços. Usar referências sintéticas nos testes e exibir o campo apenas no detalhe autorizado. A organização com um único membro fica pendente até contar com um analista elegível ou até a expiração. Nos testes, usar dois usuários distintos na mesma organização.
- **A3 — Expiração, revogação e alterações.** O prazo de análise é de 30 dias corridos a partir de `requestedAt`, comparado em UTC. A partir do limite, bloquear aprovação e rejeição no servidor, mostrar “Solicitação expirada” e permitir novo pedido sem depender de agendador. Registrar a expiração uma única vez na primeira mutação que reconciliar o pedido vencido. A revogação de `APPROVED` exige confirmação, motivo e papel `owner` ou `reviewer` na própria organização. Alterar hostname ou escopo retorna o site a `DECLARED`, invalida a solicitação ou decisão vigente e preserva o histórico em auditoria. A revogação e a alteração retiram a elegibilidade imediatamente.
- **A4 — Isolamento e permissões.** Validar vínculo, organização, papel e estado no servidor em listagens, detalhes e mutações. Restringir detalhes de evidência a `owner` e `reviewer` da organização. Impedir decisões sobre pedidos vencidos, substituídos ou invalidados por edição concorrente e impedir acesso entre organizações.
- **A5 — UX PT-BR.** Preservar o design da Sprint 001 e exibir estado e ação disponíveis por papel. Distinguir declaração, pendência, expiração, validação, rejeição e revogação. Explicar que a validação se limita ao hostname e ao escopo analisados e que a titularidade jurídica está fora dessa análise. Exibir “O monitoramento não foi iniciado.” e manter o texto de evidência fora da lista.
- **A6 — Aceite.** Rodar migração local, Vitest e build. Registrar evidências locais da migração de dados legados, análise com dois usuários, bloqueio de decisão sobre o próprio pedido, isolamento entre organizações, acesso à evidência, fronteira dos 30 dias, nova solicitação após expiração, revogação e reset por hostname ou escopo. Incluir concorrência entre decisão e alteração de escopo e regressões das Sprints 001/002.

## Impacto
Arquitetura e implementação ficam responsáveis pelo modelo, migração, transições e auditoria. QA e SegInfo validam a matriz de estados e permissões na mesma versão. UX/UI aplica os estados e textos em PT-BR. Infra fica limitada à migração do Postgres local. Handoff e operações mantêm o wake de 60 minutos.

## Pendências
O GO de produto está concedido. O aceite depende dos testes e das evidências locais de A6. Registrar qualquer falha, dívida residual ou risco em aberto no retorno.

## Próxima ação
Responsável: Cursor
Ação: implementar A1–A6 dentro do escopo aprovado e registrar o resultado e as evidências no mesmo HANDOFF-PROD-005 conforme o protocolo.
