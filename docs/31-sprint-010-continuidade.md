# SPRINT-010 — Continuidade e eficiência do handoff

**Estado:** EM_VALIDAÇÃO — contrato CONTINUIDADE_ADMIN (HANDOFF-PROD-017); ID/A3 comprovados. Evidências: `docs/32`…`docs/35-evidencia-sprint-010-a1-contrato.md`.

Terceiro ciclo real: HANDOFF-PROD-016 foi emitido, reconhecido e executado às 23:38. O prompt genérico de `Build-HandoffPrompt` restringe o agente aos arquivos do handoff e proíbe escrever novo ID, enquanto o pedido de continuidade exige avaliar rascunho, dívida e criar proposta. O GPT corretamente adiou a promoção e o Cursor encerrou às 23:39:35. A1 só estará satisfeito após resolver esse conflito de contrato com escopo mínimo autorizado, e demonstrar abertura da próxima proposta em ciclo real, sem intervenção. Preservar restrições de acesso, permissões, gastos e uma interação ativa. Não substituir a autorização de revisão/GO por automação.

Segundo ciclo real: às 23:31:34 o hook gerou `CONTINUIDADE-HANDOFF-PROD-014`, fora do padrão `HANDOFF-[A-Z0-9-]+`; às 23:31:35 `codex-invoke.log` registrou `Abort: ID ausente em estado/signal`. A continuidade foi enfileirada mas não processada. A3: `wake-api.log` 23:31:11 registra POST OK e `Coalesce skip`, confirmando a eliminação da duplicata neste caso. Corrigir A1 e comprovar o caminho da mensagem de continuidade até nova proposta; QA/SegInfo na mesma versão após ajuste.

Verificação de 05/12/2026: o Cursor encerrou HANDOFF-PROD-013 às 23:20:59; o watcher registrou `OK` às 23:21:00, mas o hook registrou `Skip wake/gpt ... status=OK` e nenhuma próxima proposta surgiu. A1 não demonstrou continuidade sem intervenção. Além disso, no mesmo aceite, às 23:20:19, houve POST OK e POST 409 concorrentes, seguido de STEER OK às 23:20:20. A3 sintético não cobriu adequadamente o comportamento real observado. Corrigir ambos, comprovar o fluxo administrativo integral e obter novos pareceres QA/SegInfo na mesma versão. Rascunho de métricas permanece aguardando.

## Objetivo

Eliminar a espera administrativa entre entregas aceitas, preparar a próxima sprint e reduzir notificações redundantes sem mudar a cadência de wake de 60 minutos.

| ID | Critério de aceite |
|---|---|
| A1 | Após evidências, QA/SegInfo e aceite de produto, encerramento administrativo permite encaminhar o próximo rascunho validado sem intervenção de Renato. Preservar novo ID, uma interação ativa e uma implementação por vez. Dívida exige saneamento exclusivo; bloqueio exige parada e relatório. |
| A2 | GPT registra `docs/proxima-sprint-feature.md` no GO aplicável, ou justificativa objetiva de impossibilidade. Rascunho não equivale a autorização. Validar ciclo administrativo sintético. |
| A3 | Uma resposta válida do GPT gera uma notificação efetiva ao Cursor, mesmo quando `RESPONDIDO` e `AGUARDANDO_CURSOR` geram eventos separados. Turnos diferentes devem continuar sendo entregues; falhas observáveis, sem descarte silencioso. Testes sintéticos de repetição e dois turnos. |
| A4 | Evidência de latência, invocações efetivas, duplicatas evitadas e bloqueios; sem estimar economia de tokens sem medição. |
| A5 | QA e SegInfo aprovam a mesma versão com regressão do canal; preservar limites, permissões, 60 minutos e ausência de custos novos. |

SEO estratégico SEM AÇÃO. SEO técnico declara impacto. Escopo exclusivamente administrativo; sem novas features, deploy, alteração de permissões, assinatura ou cadência. Cursor revisa viabilidade e consolida parecer de todos os especialistas antes do GO.
