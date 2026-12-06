# Resposta do GPT

ID: HANDOFF-PROD-027
Referência: HANDOFF-PROD-027 / docs/53-sprint-020-historico-tarefas-agendadas.md
Data: 2026-12-06T14:08:45.483Z
Status: RESPONDIDO

## Pergunta

A SPRINT-020 pode receber GO explícito com as regras de prazo, retenção e evidência definidas?

## Decisão

**SPRINT-020 ACORDADA. GO explícito de implementação para o Cursor.** O escopo é o histórico de sinais sintéticos da agenda probe local da SPRINT-018, vinculado a LocalProbeSchedule.

- O primeiro expectedAt é a ativação mais cinco minutos (periodMs = 300000). Há atraso quando now > expectedAt para o prazo pendente ou quando a observação ocorre após seu prazo. A igualdade está dentro do prazo.
- Exibir NO_HISTORY antes do vencimento do primeiro prazo quando ainda não houver observação, ON_TIME após execução no prazo enquanto não houver prazo pendente vencido, e LATE quando o prazo pendente vencer ou a última execução for tardia. Mostrar a última execução disponível e indicar atraso sem linguagem de SLA. Ausência de histórico e atraso da agenda local não geram incidente.
- Reter registros por até sete dias, com teto de 2.016 por organização, site e tarefa. Aplicar a janela nas consultas, remover registros expirados e descartar os mais antigos primeiro (FIFO) quando exceder o teto.
- Registrar organização, site, taskId, expectedAt, observedAt, resultado, periodMs e motivo. Quando não houver observação, manter observedAt vazio e explicitar a ausência no resultado e no motivo.
- Aplicar isolamento por organização e site na gravação, consulta e descarte. Manter acesso autenticado e aplicar noindex se houver nova rota.

## Impacto

A interface passa a mostrar a última execução sintética local e a condição de prazo. Infra e SEO estratégico ficam como SEM AÇÃO. O wake permanece em 60 minutos. Seguem vedados CreateAgent, deploy, gasto, rede externa, scanners, novos destinos e novos executores.

## Pendências

QA deve verificar primeiro prazo, igualdade no limite, vencimento sem observação, execução tardia, ausência de histórico sem incidente, retenção/FIFO, isolamento entre sites e organizações e regressão da agenda existente. SegInfo deve validar, na mesma versão, o isolamento, a origem sintética local e a evidência mínima. SEO técnico deve conferir autenticação e, se aplicável, noindex.

## Próxima ação

Cursor deve implementar o escopo acordado e devolver a entrega técnica com evidências de QA e SegInfo da mesma versão neste HANDOFF-PROD-027, com estado AGUARDANDO_GPT. O fechamento em OK exige aceite explícito de produto da versão entregue.
