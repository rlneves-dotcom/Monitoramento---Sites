# Continuidade pós-aceite (A1) — automático
modo: CONTINUIDADE_ADMIN
ID: HANDOFF-PROD-045
Referência: HANDOFF-PROD-044 encerrado OK
Data: 2026-12-06 14:10:52 (America/Sao_Paulo)
Status: AGUARDANDO_GPT
ultimo_autor: ORCHESTRATOR
proximo_responsavel: GPT

## Pedido
Sprint anterior `HANDOFF-PROD-044` encerrou com OK. Sem Renato no chat. Ciclo de continuidade = este ID `HANDOFF-PROD-045` (não abrir outro HANDOFF).

Contrato administrativo (A1):
1. Avaliar o contexto mínimo embutido abaixo (rascunho, dívida/bloqueio, evidência).
2. Se elegível: atribuir número de sprint de produto (sugestão SPRINT-038) e prefixo documental livre ≥ 89 (não reutilizar prefixos de evidência), materializar **apenas** `docs/NN-sprint-….md` (proposta), responder neste mesmo ID com `do-gpt.md` = proposta de revisão e `estado.md` = AGUARDANDO_CURSOR.
3. Se inválido/bloqueado: justificar em `do-gpt.md` e `estado.md` = OK (ou ERRO), sem materializar sprint.
4. Rascunho ≠ GO de execução. Sem CreateAgent, sem editar código de produto, sem gasto, wake 60 min intacto.

## Contexto mínimo verificável
- BLOQUEIO handoff: AUSENTE
- Dívida técnica: AUSENTE
- Evidência recente: 39-evidencia-sprint-012.md
- Rascunho bloqueado pelo marcador: False

### Rascunho (docs/proxima-sprint-feature.md)
# Rascunho — próxima feature

## Proposta (sucessora condicional pós-aceite SPRINT-037)

**Título:** Resumo de saúde na home autenticada  
**Origem:** backlog candidatas #1 (após promoção SPRINT-037).  
**Estado do rascunho:** elegível — **não** consumido; **não** constitui GO.

### Objetivo

Após login, exibir visão condensada do estado de saúde dos sites da organização a que o usuário pertence, usando **somente** dados e classificações já calculados localmente (observações, incidentes abertos/recuperados, alertas internos). Sem novos probes, sem rede externa, sem IA paga.

### Critérios mínimos propostos

1. Lista/resumo por site com status derivado dos dados já persistidos (ex.: última classificação, incidente aberto, alerta não lido).
2. Isolamento por organização; somente membros autenticados; noindex.
3. Sem disparar verificação sob demanda na carga da home; sem CreateAgent; sem gasto.
4. Lacunas explícitas quando não houver observações recentes.
5. QA e SegInfo na mesma versão quando houver GO futuro.

### Fora de escopo

Probes novos, scanners, credenciais, publicação, deploy, causa raiz automática.

### Dependências

Aceite explícito da SPRINT-037 (hipóteses assistidas) e ausência de dívida bloqueante.

---

Nota histórica: `rascunho_consumido` da proposta SPRINT-037 (materializada em `docs/87-sprint-037.md`, HANDOFF-PROD-044) — execução sob GO; este arquivo agora guarda a sucessora.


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