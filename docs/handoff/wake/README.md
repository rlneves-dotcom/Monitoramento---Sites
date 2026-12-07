# Fila de wake do Cursor (handoff)

Marcador local para o **Project Cursor** saber que há trabalho pendente no canal GPT ↔ Cursor.

## Por que existe

Não há push nativo **Windows → chat Cursor**. O watcher grava signals em `docs/handoff/signals/` e, via hook `scripts/hooks/on-handoff-signal.ps1`, enfileira um wake aqui. O Project (coordenador / subscription / timer) **polla** esta pasta — tipicamente o arquivo marcador `NEED_WAKE`.

## Arquivos

| Arquivo | Uso |
|---|---|
| `NEED_WAKE` | Marcador simples. Conteúdo = último `id` enfileirado (ex.: `HANDOFF-001`). Se existir → Cursor deve acordar. |
| `pending.jsonl` | Uma linha JSON por evento: `id`, `status`, `signal`, `ts` (UTC). |
| `.cursor-api-key` | User API Key (uma linha). **Fora do git.** Usado por `scripts/wake-cursor-followup.ps1`. |
| `api-followup-dedup.json` | Anti-duplicata de POSTs API (id\|status → timestamp UTC). |
| `README.md` | Este arquivo. |

Log curto do hook: `docs/handoff/historico/wake-hook.log`.  
Log API (sem key): `docs/handoff/historico/wake-api.log`.  
Acks processados: `docs/handoff/historico/wake-acked-*.jsonl`.

Quando o hook enfileira `NEED_WAKE`, também dispara em background `scripts/wake-cursor-followup.ps1` (POST Cloud Agents API no coordenador). Não bloqueia o Codex.

## Quando enfileira

O hook enfileira wake se o signal tiver:

- `status` = `AGUARDANDO_CURSOR` ou `RESPONDIDO`, **ou**
- `proximo_responsavel` = `CURSOR`

Se `status` = `AGUARDANDO_GPT` (ou próximo GPT), o **mesmo hook** dispara o orquestrador Codex em background (`scripts/invoke-gpt-handoff.ps1`) — ver `docs/handoff/orchestrator-gpt.md`. Isso **não** cria `NEED_WAKE`.

Anti-duplicata wake: o mesmo `id` + `status` já presente em `pending.jsonl` não é reenfileirado.

## Como o coordenador deve checar

```powershell
# Só inspecionar (não consome)
powershell -NoProfile -ExecutionPolicy Bypass -File "C:\Monitoramento - Sites\scripts\check-handoff-wake.ps1"

# Após processar a fila no chat
powershell -NoProfile -ExecutionPolicy Bypass -File "C:\Monitoramento - Sites\scripts\check-handoff-wake.ps1" -Ack
```

Respostas:

- `{ "needWake": true, "pending": [...], "latest": { ... } }` se `NEED_WAKE` existir
- `{ "needWake": false }` caso contrário

`-Ack` move `pending.jsonl` para `historico/wake-acked-<timestamp>.jsonl` e remove `NEED_WAKE`.

## Timer / subscription

No Project Cursor, use timer ou subscription periódica que:

1. Rode `check-handoff-wake.ps1` (ou leia `NEED_WAKE` diretamente).
2. Se `needWake: true`, leia `do-gpt.md` + `estado.md` e execute a próxima ação.
3. Após tratar, rode com `-Ack`.

Caminhos POSIX relativos ao projeto: `docs/handoff/wake/NEED_WAKE`, `docs/handoff/wake/pending.jsonl`, `scripts/hooks/on-handoff-signal.ps1`, `scripts/check-handoff-wake.ps1`.
