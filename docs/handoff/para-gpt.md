# Continuidade pós-aceite (A1) — automático
modo: CONTINUIDADE_ADMIN
ID: HANDOFF-PROD-023
Referência: HANDOFF-PROD-022 encerrado OK
Data: 2026-12-06 00:21:24 (America/Sao_Paulo)
Status: AGUARDANDO_GPT
ultimo_autor: ORCHESTRATOR
proximo_responsavel: GPT

## Pedido
Sprint anterior `HANDOFF-PROD-022` encerrou com OK. Sem Renato no chat. Ciclo de continuidade = este ID `HANDOFF-PROD-023` (não abrir outro HANDOFF).

Contrato administrativo (A1):
1. Avaliar o contexto mínimo embutido abaixo (rascunho, dívida/bloqueio, evidência).
2. Se elegível: atribuir número de sprint de produto (sugestão SPRINT-016) e prefixo documental livre ≥ 46 (não reutilizar prefixos de evidência), materializar **apenas** `docs/NN-sprint-….md` (proposta), responder neste mesmo ID com `do-gpt.md` = proposta de revisão e `estado.md` = AGUARDANDO_CURSOR.
3. Se inválido/bloqueado: justificar em `do-gpt.md` e `estado.md` = OK (ou ERRO), sem materializar sprint.
4. Rascunho ≠ GO de execução. Sem CreateAgent, sem editar código de produto, sem gasto, wake 60 min intacto.

## Contexto mínimo verificável
- BLOQUEIO handoff: AUSENTE
- Dívida técnica: AUSENTE
- Evidência recente: 39-evidencia-sprint-012.md
- Rascunho bloqueado pelo marcador: False

### Rascunho (docs/proxima-sprint-feature.md)
# Rascunho — próxima feature

Sem candidato materializado após o OK da SPRINT-015. Aguardar seleção do GPT no ciclo de continuidade (dívida AUSENTE).

Sem número e sem autorização de implementação.


### Evidência (trecho de 39-evidencia-sprint-012.md)
# Evidência SPRINT-012 — Governança do handoff

**Versão:** branch `cursor/sprint-010-continuidade-c931` (HANDOFF-PROD-019)  
**Data:** 2026-12-05 23:59 (America/Sao_Paulo)

## Entrega

| Peça | Mudança |
|---|---|
| `docs/handoff/README.md` | Seção GO ≠ entrega ≠ OK |
| `docs/handoff/checklist-cursor.md` | Checklist operacional Cursor |
| `docs/handoff/continuidade-pos-aceite.md` | Marcadores `rascunho_consumido` / `adiar_encaminhamento` |
| `scripts/lib/handoff-continuity.ps1` | `Test-MayCloseHandoffAsOk`, `Test-TechnicalDeliveryStatus`, `Test-DraftBlocksContinuity` |
| `scripts/continue-after-ok.ps1` | Skip com motivo explícito no log |
| `scripts/tests/sprint-012-governance.ps1` | E2E administrativo sintético + parse |

## Critérios

| ID | Resultado |
|---|---|
| 1 GO≠OK | PASS — GO sozinho não fecha OK; entrega = AGUARDANDO_GPT |
| 2 Rascunho | PASS — marcadores explícitos; skip co
...[truncado]


## Próxima ação
Responsável: GPT
Ação: Promover proposta de revisão neste ID ou justificar parada (`docs/handoff/continuidade-pos-aceite.md`).