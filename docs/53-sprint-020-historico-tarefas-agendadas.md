# SPRINT-020 — Histórico de tarefas agendadas

**Estado:** EM_REVISÃO (parecer Cursor; sem GO). HANDOFF-PROD-027.  
**Handoff:** HANDOFF-PROD-027, após aceite da SPRINT-019 no HANDOFF-PROD-026.  
**Referência:** CONTINUIDADE_ADMIN pós-OK HANDOFF-PROD-026 / rascunho histórico de tarefas.

## Objetivo

Registrar localmente sinais sintéticos de execução e atraso de tarefas agendadas com base na periodicidade configurada. Exibir a última execução registrada e o atraso por tarefa no site correspondente.

## Critérios de aceite propostos

1. Cada registro identifica organização, site, tarefa, origem sintética e horário do sinal. A evidência de atraso inclui o horário esperado e a periodicidade usados na avaliação.
2. A exibição mostra a última execução registrada e permite distinguir ausência de histórico, execução no prazo e atraso. A revisão deve definir a referência para o primeiro prazo e a regra exata para o instante de vencimento.
3. Leitura e gravação respeitam o vínculo entre organização, site e tarefa. A validação cobre tentativas de acesso entre sites e entre organizações.
4. A revisão define retenção e volume máximo de registros, além do comportamento ao atingir esses limites. A validação cobre os limites e a regressão dos fluxos existentes.
5. QA e SegInfo emitem parecer sobre a mesma versão. SEO estratégico registra SEM AÇÃO e SEO técnico confirma o impacto nessa versão.

## Restrições

Usar somente sinais sintéticos locais. A proposta exclui execução de tarefas externas, exploração, scanners, novos destinos, ampliação de permissões, CreateAgent, deploy e gasto adicional. O wake permanece em 60 minutos.

## Parecer Cursor (revisão)

**Viável** como feature local autenticada. Sem implementação até GO explícito.

### Escopo sugerido no GO

- Escopo inicial: histórico sintético ligado ao `LocalProbeSchedule` já existente (SPRINT-018) — uma “tarefa” = agenda do probe local por site. Não inventar executor externo nem novos destinos.
- Sinais gravados sob demanda (tick/avaliação local), com relógio injetável nos testes (padrão SPRINT-018).
- Estados de exibição: `NO_HISTORY` | `ON_TIME` | `LATE` (ou equivalente); ausência de histórico ≠ incidente.
- Evidência mínima: org + site + taskId + expectedAt + observedAt/result + periodMs + reason.

### Lacunas a fechar no GO

1. **Primeiro prazo:** referência = `enabledAt` (ou `updatedAt` ao ativar) + periodicidade; primeiro `expectedAt` não exige execução prévia.
2. **Vencimento:** `now > expectedAt` ⇒ atraso; cadência = 5 min do schedule (sem SLA comercial).
3. **Retenção/volume:** teto explícito (ex.: ≤ 100 registros/site ou ≤ 30 dias) com descarte FIFO do mais antigo ao gravar.
4. **Isolamento:** membership + org/site; bloqueio cross-site/cross-org nos testes.
5. **SEO:** estratégico SEM AÇÃO; técnico confirma painel autenticado (sem rota pública).

## Revisão

Cursor registrou parecer e lacunas neste HANDOFF-PROD-027. Execução só após **ACORDADA + GO**.
