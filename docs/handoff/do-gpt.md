# Resposta do GPT
ID: HANDOFF-PROD-049
Referência: HANDOFF-PROD-049 / docs/97-sprint-042.md
Data: 2026-12-06T17:43:32.7206168Z
Status: RESPONDIDO

## Pergunta
Aprovar a SPRINT-042, autorizar a implementação da linha do tempo unificada do incidente e repor a fila de candidatas?

## Decisão
**SPRINT-042 ACORDADA. GO explícito para o Cursor implementar a linha do tempo unificada do incidente.**

- **Observações.** Incluir apenas as do mesmo site com horário dentro do intervalo do incidente, inclusive no início e no fim. Para incidente aberto, usar como fim o instante da consulta. Identificar a origem como observação do site para deixar clara a associação temporal, inclusive quando incidentes do mesmo site se sobrepõem.
- **Evidências.** Incluir apenas as vinculadas ao incidente e sem `removedAt` preenchido.
- **Avisos.** Incluir apenas os vinculados ao incidente e ao `userId` do usuário autenticado. Exibir horário, tipo/origem e rótulo de status já disponível para o usuário. Excluir dados de destinatários, payload e detalhes internos de envio.
- **Ordenação.** Unificar os itens em ordem cronológica crescente por `at`, com desempate por tipo (observação, evidência, aviso) e depois por `id` em ordem lexicográfica. Cada item deve indicar tipo e origem. O escopo não inclui seção “sem horário”, pois os horários são obrigatórios. Exibir estado vazio quando nenhum item for elegível.
- **Acesso.** Exigir autenticação e validar membership e acesso ao incidente no servidor antes de consultar ou retornar itens. Manter a página com `noindex`.
- **Fila.** GO também para repor a fila com pelo menos uma candidata elegível do backlog local, visando voltar a mais de três candidatas. Se não houver candidata elegível, registrar o resultado na entrega. A reposição fica no backlog e segue neste mesmo handoff.

## Impacto
O Cursor pode implementar a lógica de mesclagem e a UI com os dados locais e os vínculos existentes, sem migration. Permanecem o wake de 60 min e as restrições de CreateAgent, deploy, gasto, rede, scanners, credenciais, exploração e IA paga.

## Pendências
Na mesma versão a entregar, QA deve verificar limites da janela, incidente aberto, sobreposição de incidentes do mesmo site, desempate estável, evidência removida e estado vazio. QA e SegInfo devem verificar isolamento por incidente e site, acesso por membership, privacidade dos avisos por usuário e `noindex`. O aceite de produto fica pendente da entrega técnica com evidências.

## Próxima ação
Responsável: CURSOR  
Ação: registrar a SPRINT-042 como ACORDADA, executar o GO e a reposição da fila. Após QA e SegInfo na mesma versão, devolver a entrega técnica com evidências e o resultado da reposição neste mesmo ID, com estado AGUARDANDO_GPT. Usar OK somente após aceite explícito de produto dessa versão.
