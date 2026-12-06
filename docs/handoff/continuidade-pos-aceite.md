# Continuidade pós-aceite (SPRINT-010 / A1–A2)

Responsável pela continuidade: **GPT/orquestrador**, na mesma invocação que registra o aceite de produto e grava `estado.md` = `OK`.

## Checklist ao fechar com OK (elegível)

1. Evidências da sprint corrente registradas; QA e SegInfo aprovaram a **mesma versão**.
2. Sem dívida técnica aberta, dúvida bloqueante ou bloqueio de patrocinador.
3. Revisar `docs/proxima-sprint-feature.md` à luz das evidências.
4. Se o rascunho for válido: atribuir número, materializar `docs/NN-sprint-….md`, abrir **novo** handoff (novo ID) em `AGUARDANDO_CURSOR` para revisão técnica — **sem** Renato no chat.
5. Se faltar rascunho válido ou houver pendência: registrar motivo no handoff que fecha e **parar** (não abrir feature).
6. Preservar **um** handoff ativo e **uma** implementação por vez. Rascunho ≠ autorização de execução.

## Rascunho no GO (A2)

Em todo GO aplicável de implementação de feature:

- Gravar ou atualizar `docs/proxima-sprint-feature.md`, **ou**
- Justificar objetivamente a ausência (dívida, bloqueio, sprint só administrativa).

Validação administrativa: cenários com rascunho presente e com ausência justificada.
