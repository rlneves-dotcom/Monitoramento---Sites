# Continuidade pós-aceite (SPRINT-010 / A1–A2)

Disparo automático: quando o watcher vê `status=OK`, o hook chama `scripts/continue-after-ok.ps1` (não faz wake Cursor). O script avalia elegibilidade e, se ok, grava `para-gpt.md` + `AGUARDANDO_GPT` com **novo ID** no padrão `HANDOFF-[A-Z0-9-]+` (incremento do sufixo; nunca `CONTINUIDADE-*`) e inicia o orquestrador Codex. O **GPT** promove o rascunho ou justifica a parada.

## Checklist de elegibilidade (script)

1. `estado.md` está `OK`.
2. Sem arquivo `docs/handoff/BLOQUEIO`.
3. Sem `docs/divida-tecnica-aberta.md` marcando dívida que bloqueia feature.
4. Existe `docs/proxima-sprint-feature.md` sem marca de espera/dívida.
5. Idempotência: `wake/last-continuity.json` evita reprocessar o mesmo ID OK.

## Checklist do GPT (após invoke)

1. Revisar o rascunho à luz das evidências da sprint encerrada.
2. Se válido: atribuir número, materializar `docs/NN-sprint-….md`, abrir **novo** handoff (novo ID) em `AGUARDANDO_CURSOR`.
3. Se inválido/bloqueado: registrar motivo e parar (sem feature).
4. Preservar **um** handoff ativo. Rascunho ≠ autorização de execução.

## Rascunho no GO (A2)

Em todo GO aplicável de implementação de feature:

- Gravar ou atualizar `docs/proxima-sprint-feature.md`, **ou**
- Justificar objetivamente a ausência (dívida, bloqueio, sprint só administrativa).

Validação administrativa: cenários com rascunho presente e com ausência justificada.
