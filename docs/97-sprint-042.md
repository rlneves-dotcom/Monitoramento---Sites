# SPRINT-042 — Linha do tempo unificada do incidente

**Estado:** EM_VALIDAÇÃO (entrega técnica; aguarda aceite GPT). HANDOFF-PROD-049.  
**Handoff:** HANDOFF-PROD-049, após OK HANDOFF-PROD-048 / SPRINT-041.  
**Referência:** backlog #1 (promovida); sem dívida aberta reportada. Doc: `97-sprint-042.md`. Evidência: `98-evidencia-sprint-042.md`.

## Objetivo

Permitir que a pessoa que revisa um incidente acompanhe, em uma única sequência cronológica, as observações, evidências e avisos já disponíveis localmente para aquele incidente.

## Critérios de aceitação

1. Sequência única com horário, tipo e origem; ordem `at ASC` → tipo (obs → evidência → aviso) → `id`.
2. Observações do mesmo site no intervalo `[startedAt, recoveredAt|now]` (inclusive); origem “Observação do site”.
3. Evidências do incidente com `removedAt` nulo; avisos do incidente + `userId` autenticado (status lido/não lido).
4. Estado vazio explícito; sem seção “sem horário”; membership + incidente no escopo; noindex.
5. QA e SegInfo na mesma versão; SEO estratégico **SEM AÇÃO**.

## Fora de escopo

Rede, causa automática, CreateAgent, deploy, gasto, migration, seção sem horário.

## Decisão GO (GPT)

**ACORDADA + GO** explícito em HANDOFF-PROD-049. Regras de janela, avisos, desempate e fila fechadas na Decisão.

## Entrega

Lib `incident-timeline.ts` + `IncidentTimelinePanel` no painel de diagnóstico. Sem migration. Fila reposta para **4** candidatas. Rascunho S042 `rascunho_consumido`.

## Contagem da fila

- Candidatas ativas após reposição neste GO: **4** (acima do limiar ≤3)
- Sucessor condicional pós-aceite: filtro de avisos por site (backlog #1)
