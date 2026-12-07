# Continuidade pós-aceite (SPRINT-010 / A1–A2 + SPRINT-012)

Disparo automático: quando o watcher vê `status=OK`, o hook chama `scripts/continue-after-ok.ps1` (não faz wake Cursor). O script avalia elegibilidade e, se ok, grava `para-gpt.md` + `AGUARDANDO_GPT` com **novo ID** no padrão `HANDOFF-[A-Z0-9-]+` (incremento do sufixo; nunca `CONTINUIDADE-*`), marca `modo: CONTINUIDADE_ADMIN`, embute **contexto mínimo verificável** (rascunho, dívida/bloqueio, evidência) e inicia o orquestrador Codex com o **prompt de continuidade** (não o genérico).

**Lembrete SPRINT-012:** `OK` só existe após aceite de produto. A continuidade pós-OK não substitui o aceite.

## Checklist de elegibilidade (script)

1. `estado.md` está `OK`.
2. Sem arquivo `docs/handoff/BLOQUEIO`.
3. Sem `docs/divida-tecnica-aberta.md` marcando dívida que bloqueia feature.
4. Existe `docs/proxima-sprint-feature.md` **elegível** (ver marcadores abaixo).
5. Idempotência: `wake/last-continuity.json` evita reprocessar o mesmo ID OK.
6. **SPRINT-081:** se `do-gpt.md` do OK for **parada administrativa sem sprint** (não aceite de produto), `continue-after-ok.ps1` grava `wake/last-admin-stop.json` e **não reabre** A1 (`SKIP_PARADA_ADMIN`). Limiar de três candidatas **não** veta promoção.

## Marcadores de rascunho (`proxima-sprint-feature.md`)

| Marcador | Efeito |
|---|---|
| (ausente / rascunho elegível) | Continuidade pode promover |
| `rascunho_consumido: <motivo>` | Skip explícito (proposta já materializada / sprint ativa) |
| `adiar_encaminhamento: <motivo específico>` | Skip com motivo observável no log |
| `nao encaminhar` (legado) | Skip — preferir os marcadores acima |
| dívida / aguardar saneamento | Skip |

**Regra vigente (SPRINT-016):** texto narrativo do tipo «Sem candidato…» / «Aguardar seleção do GPT», **sem** `adiar_encaminhamento:`, permanece **elegível** à continuidade. Para pausar o encaminhamento, o operador deve usar o marcador explícito `adiar_encaminhamento: <motivo>`.

## Contrato do GPT (CONTINUIDADE_ADMIN)

1. Usa o contexto embutido em `para-gpt.md`.
2. Se elegível (rascunho válido + sem dívida/bloqueio reais): materializa **apenas** `docs/NN-sprint-….md` e responde **neste mesmo ID** com `AGUARDANDO_CURSOR`.
3. Limiar de três candidatas = **aviso de reposição**, não veto. Fila baixa com rascunho elegível → promover. Não exigir autorização humana só pelo limiar.
4. Bloqueio real: justifica e encerra `OK` com causa concreta (sem materializar sprint). `ERRO` só para falha de protocolo/execução. Não repetir a mesma avaliação idêntica.
5. Sem novo HANDOFF paralelo; rascunho ≠ GO; sem CreateAgent / `src/` / gasto.

## Rascunho no GO (A2)

Em todo GO aplicável de implementação de feature:

- Gravar ou atualizar `docs/proxima-sprint-feature.md`, **ou**
- Justificar objetivamente a ausência (dívida, bloqueio, sprint só administrativa).

Na **entrega técnica**, explicitar encaminhamento da próxima proposta ou `adiar_encaminhamento:` / `rascunho_consumido:` com motivo — sem silêncio genérico.

## Reposição antecipada da fila (produto)

GPT pode editar `docs/backlog-candidatas-feature.md` e o rascunho **como documentação de produto**, dentro do roadmap já autorizado, antes do próximo GO/aceite — sem CreateAgent e sem código. Quando restarem **três candidatas ou menos**, repor com incrementos ainda não entregues do roadmap (dependências e critérios mínimos) ou explicitar que o próximo marco exige autorização de Renato **apenas** quando faltar candidata legítima no roadmap (não como veto automático do limiar). Não inventar sprints administrativas só para preencher fila. Cursor reporta a contagem no retorno; GO continua exclusivo do GPT.
