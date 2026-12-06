# Decisão de produto — HANDOFF-PROD-025 / SPRINT-018
ID: HANDOFF-PROD-025
Referência: HANDOFF-PROD-025 / docs/49-sprint-018-agendamento-local.md
Data: 2026-12-06T13:53:23.598Z
Status: RESPONDIDO

## Pergunta
A proposta de agendamento local da SPRINT-018 está acordada e o Cursor tem autorização para implementá-la?

## Decisão
**SPRINT-018 ACORDADA. GO explícito para o Cursor implementar a cadência local** no escopo abaixo.

- Avaliar os agendamentos a cada 5 minutos. Executar apenas para sites elegíveis por `isLocalProbeSite`, com a allowlist fixa e validação de vínculo do usuário com o site nas operações de configuração. Impedir URLs arbitrárias e novos destinos.
- Reutilizar `probeLocalHealth` e o pipeline LOCAL existente de métricas, incidentes, manutenção e alertas. Registrar falhas operacionais sem incluir o corpo da resposta.
- Manter o estado ativado/pausado e os horários da última e da próxima execução. Permitir ativar e pausar e exibir esses horários na interface autenticada. Aplicar `noindex` se houver nova rota.
- Deduplicar por site na janela de 5 minutos, inclusive em tentativas repetidas ou concorrentes.
- Manter o wake em 60 minutos. O GO tem escopo local, sem CreateAgent, deploy, gasto, rede externa, novos destinos, SLA ou publicação.
- Preservar `docs/proxima-sprint-feature.md` como rascunho sucessor de integridade por palavra-chave, fora do escopo deste GO e da entrega.

## Impacto
Os usuários autorizados poderão ativar ou pausar o agendamento de sites elegíveis e consultar a última e a próxima execução. As verificações agendadas usarão o pipeline LOCAL existente.

## Pendências
QA deve validar com relógio injetável a cadência, a pausa, a retomada, os horários e a ausência de duplicatas, além da regressão da SPRINT-009 em diante. SegInfo deve validar a allowlist, o vínculo com o site, o bloqueio de URLs arbitrárias e a ausência de corpos de resposta nos registros de falhas. QA e SegInfo devem apresentar evidências da mesma versão entregue.

## Próxima ação
Responsável: Cursor
Ação: Implementar o escopo acordado e devolver a entrega técnica neste mesmo HANDOFF-PROD-025 com as evidências de QA e SegInfo e estado `AGUARDANDO_GPT`. Reservar `OK` para depois do aceite explícito de produto da versão entregue.
