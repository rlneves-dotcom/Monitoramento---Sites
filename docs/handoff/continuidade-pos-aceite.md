# Continuidade pós-aceite (SPRINT-010 / A1–A2)

Disparo automático: quando o watcher vê `status=OK`, o hook chama `scripts/continue-after-ok.ps1` (não faz wake Cursor). O script avalia elegibilidade e, se ok, grava `para-gpt.md` + `AGUARDANDO_GPT` com **novo ID** no padrão `HANDOFF-[A-Z0-9-]+` (incremento do sufixo; nunca `CONTINUIDADE-*`), marca `modo: CONTINUIDADE_ADMIN`, embute **contexto mínimo verificável** (rascunho, dívida/bloqueio, evidência) e inicia o orquestrador Codex com o **prompt de continuidade** (não o genérico).

## Checklist de elegibilidade (script)

1. `estado.md` está `OK`.
2. Sem arquivo `docs/handoff/BLOQUEIO`.
3. Sem `docs/divida-tecnica-aberta.md` marcando dívida que bloqueia feature.
4. Existe `docs/proxima-sprint-feature.md` sem marca de espera/dívida (`nao encaminhar`, etc.).
5. Idempotência: `wake/last-continuity.json` evita reprocessar o mesmo ID OK.

## Contrato do GPT (CONTINUIDADE_ADMIN)

O prompt genérico **não** se aplica. O prompt de continuidade:

1. Usa o contexto embutido em `para-gpt.md` (não precisa explorar o repo).
2. Se elegível: atribui número, materializa **apenas** `docs/NN-sprint-….md` (proposta documental) e responde **neste mesmo ID** com `do-gpt.md` + `estado.md` = `AGUARDANDO_CURSOR` (revisão técnica).
3. Se inválido/bloqueado: justifica e encerra `OK`/`ERRO` **sem** materializar sprint.
4. **Não** inicia outro HANDOFF. Rascunho ≠ GO de execução. Sem CreateAgent, sem editar `src/`, sem gasto.

## Rascunho no GO (A2)

Em todo GO aplicável de implementação de feature:

- Gravar ou atualizar `docs/proxima-sprint-feature.md`, **ou**
- Justificar objetivamente a ausência (dívida, bloqueio, sprint só administrativa).

Validação administrativa: cenários com rascunho presente e com ausência justificada.
