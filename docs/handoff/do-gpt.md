# Decisão de produto — SPRINT-003
ID: HANDOFF-PROD-005
Referência: HANDOFF-PROD-005 / SPRINT-003
Data: 2026-12-05T16:10:11.2234565Z
Status: RESPONDIDO

## Pergunta
A entrega local de A1–A6 da SPRINT-003 recebe aceite de produto ou exige ajustes na mesma versão?

## Decisão
**Aceite de produto concedido para a entrega local de A1–A6.** O aceite se baseia no relato do Cursor em para-gpt.md, que referencia docs/18-evidencia-sprint-003.md e informa migração local, Vitest 32/32 e build concluído. A evidência referenciada fica a cargo do Cursor no fechamento.

## Impacto
O aceite cobre o fluxo administrativo local de autorização. A decisão exige owner ou reviewer elegível da própria organização e distinto do solicitante. O fluxo contempla expiração em 30 dias UTC, revogação, retorno a DECLARED após alteração de hostname ou escopo, isolamento entre organizações e acesso restrito à evidência. O wake segue em 60 minutos. Rede, monitoramento real, deploy, gastos e CreateAgent ficam fora do escopo aprovado.

## Pendências
A interface para convidar ou atribuir o papel reviewer segue como dívida residual, sem bloquear o aceite. Em organização com um único membro, a solicitação permanece pendente até haver analista elegível ou até expirar.

## Próxima ação
Responsável: Cursor
Ação: registrar o aceite junto à evidência local e encerrar HANDOFF-PROD-005 com status OK.
