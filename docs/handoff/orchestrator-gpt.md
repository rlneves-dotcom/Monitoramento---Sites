# Orquestrador GPT (Codex) — canal handoff

Acorda o GPT de produto **sem Renato colar prompt**, quando `estado.md` indica `AGUARDANDO_GPT`.

**Projeto:** Monitoramento - Sites (não Eloevo)  
**Preferência:** Codex CLI (assinatura ChatGPT) — **não** API OpenAI cobrada por padrão.

---

## Como Renato inicia (entrada única)

Duplo clique ou terminal:

```bat
C:\Monitoramento - Sites\scripts\start-handoff-watcher.cmd
```

Alias equivalente:

```bat
C:\Monitoramento - Sites\scripts\start-handoff-channel.cmd
```

Isso sobe **tudo** ponta a ponta numa janela:

| Peça | O que faz |
|---|---|
| `watch-handoff.ps1` | FileSystemWatcher em `para-gpt.md` / `do-gpt.md` / `estado.md` |
| Hook `on-handoff-signal.ps1` | Reage a cada signal |
| Wake Cursor | Se `AGUARDANDO_CURSOR` / `RESPONDIDO` → `wake/NEED_WAKE` |
| Orquestrador GPT | Se `AGUARDANDO_GPT` → `invoke-gpt-handoff.ps1` (background) |

Parar: `Ctrl+C` na mesma janela.

---

## Requisitos

1. **Codex CLI** no PATH  
   - Já instalável com: `winget install --id OpenAI.Codex -e`  
   - Alternativa: `npm i -g @openai/codex`
2. **Login:** `codex login` (ChatGPT / conta OpenAI do Renato)  
   - Conferir: `codex login status` → deve mostrar `Logged in …`
3. PowerShell 5.1+ (Windows)

Sem Codex ou sem login, o orquestrador **aborta com instrução clara** e **não inventa** `do-gpt.md`.

---

## Scripts (POSIX relativos ao projeto)

| Caminho | Papel |
|---|---|
| `scripts/start-handoff-watcher.cmd` | **Entrada única** (chama o channel) |
| `scripts/start-handoff-channel.cmd` | Mesmo canal, título explícito |
| `scripts/watch-handoff.ps1` | Watcher + chama hook |
| `scripts/hooks/on-handoff-signal.ps1` | Wake Cursor + dispara GPT |
| `scripts/invoke-gpt-handoff.ps1` | Monta prompt + `codex exec` |
| `scripts/start-gpt-orchestrator.cmd` | One-shot manual / dry-run |
| `docs/handoff/.last-gpt-invoke.json` | Idempotência por ID |
| `docs/handoff/historico/codex-invoke.log` | Log das invocações |

---

## Continuidade pós-aceite (SPRINT-010)

Ao fechar um ciclo com `OK` elegível, o GPT (nesta invocação) segue `docs/handoff/continuidade-pos-aceite.md`: revisar `proxima-sprint-feature.md`, promover para novo handoff/ID se válido, ou registrar motivo e parar. Sem CreateAgent. Rascunho ≠ GO de execução.

Wake Cursor: coalescência de `RESPONDIDO`+`AGUARDANDO_CURSOR` da mesma resposta (janela 3s, `source_file` complementar) em `wake-cursor-followup.ps1` após entrega confirmada; turnos distintos (GO vs aceite) permanecem separados (`signalLeaf` + janela).

## Fluxo AGUARDANDO_GPT

1. Cursor (ou humano) grava `para-gpt.md` + `estado.md` = `AGUARDANDO_GPT` (atômico).
2. Watcher emite `signals/signal-…-AGUARDANDO_GPT-….json`.
3. Hook inicia `invoke-gpt-handoff.ps1` em background.
4. Script verifica Codex + auth; se OK, marca idempotência e `PROCESSANDO_GPT`.
5. Roda:  
   `codex exec --skip-git-repo-check --approve-for-me -C <projeto> …`  
   (`--approve-for-me` já usa sandbox `workspace-write`; não combinar com `--sandbox`.)
6. Codex deve escrever `do-gpt.md` e `estado.md` → `AGUARDANDO_CURSOR`.
7. Hook de wake enfileira `NEED_WAKE` para o Cursor.

Idempotência: o mesmo `ID|AGUARDANDO_GPT` em `.last-gpt-invoke.json` **não** reinvoca (use `-Force` só em emergência).

---

## One-shot / dry-run

```bat
scripts\start-gpt-orchestrator.cmd dry-run
```

```powershell
powershell -NoProfile -ExecutionPolicy Bypass -File .\scripts\invoke-gpt-handoff.ps1 -DryRun
```

Dry-run valida PATH/auth e grava o prompt em `historico/codex-prompt-<ID>.txt` **sem** chamar Codex nem alterar handoff de produção.

---

## Fallback API cobrada (só se Codex inviável)

**Não usar por padrão.** Se no futuro for necessário:

1. Documentar chave em secret do ambiente (nunca no repo).
2. Script separado (não este) chamando Responses/Chat Completions.
3. Mesmo contrato de arquivos: template `do-gpt.md` + `estado.md` `AGUARDANDO_CURSOR`.
4. Manter este orquestrador preferindo Codex.

---

## Limites

- Precisa da janela do canal aberta (não é serviço Windows).
- Depende de login/quota ChatGPT do Codex — falha ≠ resposta inventada.
- Projeto local pode não ser git: o invoke passa `--skip-git-repo-check`.
- 1 interação por vez (regra do README do handoff).
- Smoke/orquestração real altera `do-gpt.md` / `estado.md` — use ID de teste dedicado.

---

## Troubleshooting

| Sintoma | Ação |
|---|---|
| `Codex CLI não encontrado` | `winget install OpenAI.Codex` e reabra o terminal |
| `Codex NÃO autenticado` | `codex login` |
| Nada dispara em `AGUARDANDO_GPT` | Confirme que o `.cmd` único está rodando; veja `historico/wake-hook.log` e `codex-invoke.log` |
| Reinvoca o mesmo ID | Apague a chave em `.last-gpt-invoke.json` ou use `-Force` |
| Codex OK mas estado parado | Leia `historico/codex-last-message-<ID>.txt` e o log |
