# Continuidade pós-aceite (A1) — automático
modo: CONTINUIDADE_ADMIN
ID: HANDOFF-PROD-046
Referência: HANDOFF-PROD-045 encerrado OK
Data: 2026-12-06 14:17:42 (America/Sao_Paulo)
Status: AGUARDANDO_GPT
ultimo_autor: ORCHESTRATOR
proximo_responsavel: GPT

## Pedido
Sprint anterior `HANDOFF-PROD-045` encerrou com OK. Sem Renato no chat. Ciclo de continuidade = este ID `HANDOFF-PROD-046` (não abrir outro HANDOFF).

Contrato administrativo (A1):
1. Avaliar o contexto mínimo embutido abaixo (rascunho, dívida/bloqueio, evidência).
2. Se elegível: atribuir número de sprint de produto (sugestão SPRINT-039) e prefixo documental livre ≥ 91 (não reutilizar prefixos de evidência), materializar **apenas** `docs/NN-sprint-….md` (proposta), responder neste mesmo ID com `do-gpt.md` = proposta de revisão e `estado.md` = AGUARDANDO_CURSOR.
3. Se inválido/bloqueado: justificar em `do-gpt.md` e `estado.md` = OK (ou ERRO), sem materializar sprint.
4. Rascunho ≠ GO de execução. Sem CreateAgent, sem editar código de produto, sem gasto, wake 60 min intacto.

## Contexto mínimo verificável
- BLOQUEIO handoff: AUSENTE
- Dívida técnica: AUSENTE
- Evidência recente: 39-evidencia-sprint-012.md
- Rascunho bloqueado pelo marcador: False

### Rascunho (docs/proxima-sprint-feature.md)
# Rascunho — próxima feature

## Proposta (sucessora condicional pós-aceite SPRINT-038)

**Título:** Exportação de evidências do incidente  
**Origem:** backlog candidatas #1 (após promoção/execução SPRINT-038).  
**Estado do rascunho:** elegível — **não** consumido; **não** constitui GO.

### Objetivo

Permitir a um membro autenticado baixar/pacote local das evidências já anexadas a um incidente no escopo da organização, sem upload externo, publicação ou rede.

### Critérios mínimos propostos

1. Exportar apenas evidências ativas do incidente selecionado (org/site isolados).
2. Formato local (ex.: texto/CSV) sem credenciais, URLs proibidas ou segredos.
3. Autenticação + membership; noindex; sem CreateAgent/gasto.
4. QA e SegInfo na mesma versão quando houver GO futuro.

### Fora de escopo

Upload externo, e-mail, webhooks, scanners, alteração de produção.

### Dependências

Aceite explícito da SPRINT-038 e ausência de dívida bloqueante.

---

Nota histórica: `rascunho_consumido` da proposta SPRINT-038 (materializada em `docs/89-sprint-038.md`, HANDOFF-PROD-045).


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