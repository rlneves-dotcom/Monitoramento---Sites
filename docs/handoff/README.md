# Canal de handoff GPT ↔ Cursor — Monitoramento - Sites

Protocolo local de troca de mensagens entre o **GPT** (decisões / esclarecimentos) e o **Cursor** (execução no projeto), via arquivos nesta pasta. Sem API OpenAI cobrada por padrão.

**Projeto:** Monitoramento - Sites  
**Pasta canônica:** `docs/handoff/`  
**1 interação por vez.** Não abrir um novo `HANDOFF-…` enquanto outro estiver ativo (exceto `OK` ou `ERRO` já encerrado).

---

## Papéis

| Papel | Responsabilidade |
|---|---|
| **Cursor** | Escreve pedidos em `para-gpt.md`, lê `do-gpt.md`, atualiza `estado.md`, executa no repositório. |
| **GPT** | Lê `para-gpt.md`, responde em `do-gpt.md`, atualiza `estado.md`. Não edita código do projeto via este canal. |
| **Watcher** (`scripts/watch-handoff.ps1`) | Detecta mudanças, anti-duplicata, grava sinais em `signals/` e log em `historico/watcher.log`. |
| **Orquestrador GPT** (`scripts/invoke-gpt-handoff.ps1`) | Se `AGUARDANDO_GPT`, acorda Codex CLI para responder sem colar prompt. Ver `orchestrator-gpt.md`. |
| **Renato** | Resolve bloqueios em `AGUARDANDO_RENATO`; inicia/para o canal com o script único abaixo. |

---

## Arquivos

| Arquivo | Direção | Uso |
|---|---|---|
| `para-gpt.md` | Cursor → GPT | Pedido / pergunta |
| `do-gpt.md` | GPT → Cursor | Resposta / decisão |
| `estado.md` | Ambos | Estado atual da interação |
| `.last-seen.json` | Watcher | mtimes / IDs / status já processados |
| `historico/` | Sistema | Log do watcher; cópias opcionais de handoffs fechados |
| `signals/` | Watcher → Cursor | Sinais claros para o Cursor reagir |

Templates vazios já estão na pasta. Ao iniciar um handoff real, **incremente o ID** e preencha os campos.

---

## Estados (`estado.md` → `status`)

| Status | Significado | Próximo responsável típico |
|---|---|---|
| `AGUARDANDO_GPT` | Pedido em `para-gpt.md` pronto | GPT |
| `PROCESSANDO_GPT` | GPT está elaborando a resposta | GPT |
| `AGUARDANDO_CURSOR` | Resposta em `do-gpt.md` pronta | Cursor |
| `OK` | Ciclo concluído / idle | NENHUM |
| `AGUARDANDO_RENATO` | Bloqueio humano | Renato |
| `ERRO` | Falha no protocolo ou execução | Renato / Cursor |

Estados válidos apenas estes. Não inventar sinônimos.

### GO ≠ entrega ≠ OK (SPRINT-012)

- **GO de implementação** (GPT): autoriza o Cursor a executar; **não** equivale a aceite de produto nem a `OK`.
- **Entrega técnica** (Cursor, após QA/SegInfo da mesma versão): `estado.md` = **`AGUARDANDO_GPT`** com evidências — nunca `OK` só porque houve GO.
- **OK**: somente após **aceite explícito de produto** da mesma versão entregue.
- Checklist operacional: [`checklist-cursor.md`](./checklist-cursor.md). Helpers: `Test-MayCloseHandoffAsOk`, `Test-TechnicalDeliveryStatus` em `scripts/lib/handoff-continuity.ps1`.

---

## IDs

- Formato: `HANDOFF-[A-Z0-9-]+` (ex.: `HANDOFF-001`, `HANDOFF-SMOKE-001`).
- O mesmo ID deve aparecer em `para-gpt.md`, `do-gpt.md` e `estado.md` durante a interação.
- Novo ciclo = novo ID (incrementar). Não reutilizar ID de ciclo já `OK`/`ERRO` para outra pergunta.
- Anti-duplicata do watcher: chave `id|status|arquivo|mtime` — o mesmo combo não gera outro signal.

---

## Gravação atômica (obrigatório)

Para evitar o watcher ler arquivo pela metade:

1. Escrever o conteúdo completo em um temporário na **mesma pasta** (ex.: `para-gpt.md.tmp`).
2. Substituir o destino com rename/move atômico (`Move-Item -Force` no PowerShell, ou equivalente).
3. Só depois atualizar `estado.md` (também de forma atômica).
4. Ordem sugerida no ciclo Cursor→GPT: `para-gpt.md` → `estado.md` (`AGUARDANDO_GPT`).
5. Ordem sugerida no ciclo GPT→Cursor: `do-gpt.md` → `estado.md` (`AGUARDANDO_CURSOR`).

Nunca editar “ao vivo” o arquivo definitivo com o editor se o watcher estiver ativo — use save atômico ou pause o watcher em emergências.

---

## Anti-duplicata e 1 interação por vez

- **Uma interação ativa:** se `estado.md` não estiver em `OK` ou `ERRO`, não iniciar outro handoff.
- O watcher **não reprocessa** o mesmo `ID` + `status` + `mtime` já registrado em `.last-seen.json`.
- Eco do próprio watcher / saves repetidos com o mesmo conteúdo são ignorados (debounce + last-seen).
- Se precisar reenviar a mesma pergunta: novo ID **ou** alterar status de forma explícita e bump de conteúdo/mtime intencional (preferir novo ID).

---

## Como o Cursor deve reagir ao signal

Quando o watcher grava um arquivo em `signals/` (ex.: `signal-HANDOFF-001-AGUARDANDO_CURSOR-....json`):

1. Ler o JSON do signal (`id`, `status`, `source_file`, `action_hint`).
2. Se `status` = `AGUARDANDO_CURSOR` (ou `action_hint` = `process_gpt_reply`):
   - Ler `do-gpt.md` e `estado.md`.
   - Executar a próxima ação descrita.
   - Atualizar `estado.md` para `OK` (ou `AGUARDANDO_RENATO` / `ERRO`).
3. Se `status` = `AGUARDANDO_GPT`: o Cursor **não** precisa agir no código — o hook dispara o orquestrador Codex (`invoke-gpt-handoff.ps1`) em background.
4. Se `AGUARDANDO_RENATO` / `ERRO`: notificar Renato; não inventar decisão.
5. Após processar, **não** apagar o signal imediatamente (serve de auditoria); o watcher não reemite o mesmo combo.

Hook local opcional: se existir `scripts\hooks\on-handoff-signal.ps1` (ou `.cmd`), o watcher tenta executá-lo com o caminho do signal como argumento. Sem esse arquivo, só o signal + log bastam.

---

## Como rodar / parar o canal (entrada única)

**Um duplo clique sobe tudo** (watcher + wake Cursor + orquestrador GPT/Codex):

```bat
C:\Monitoramento - Sites\scripts\start-handoff-watcher.cmd
```

Equivalente: `scripts\start-handoff-channel.cmd`.

Detalhes do lado GPT: [`orchestrator-gpt.md`](./orchestrator-gpt.md).

Só o watcher (avançado):

```powershell
cd "C:\Monitoramento - Sites"
powershell -NoProfile -ExecutionPolicy Bypass -File .\scripts\watch-handoff.ps1
```

One-shot / dry-run do GPT (opcional; o hook já cobre o fluxo normal):

```bat
scripts\start-gpt-orchestrator.cmd dry-run
```

### Parar

- Na janela do canal: `Ctrl+C`.
- Ou fechar a janela do console iniciada pelo `.cmd`.

### O que o canal faz / não faz

- **Faz:** observa `para-gpt.md`, `do-gpt.md`, `estado.md`; debounce; grava `signals\*.json`; anexa em `historico\watcher.log`; atualiza `.last-seen.json`; enfileira `wake/NEED_WAKE` para o Cursor; em `AGUARDANDO_GPT` invoca Codex (`historico/codex-invoke.log`).
- **Não faz:** chamar API OpenAI cobrada por padrão; inventar `do-gpt.md` sem Codex autenticado; abrir o Cursor IDE por push nativo (usa `NEED_WAKE` + timer do Project).

### Requisitos rápidos do GPT automático

1. `winget install --id OpenAI.Codex -e` (se `codex` não estiver no PATH)
2. `codex login` → `codex login status` deve dizer Logged in
3. Manter a janela do `start-handoff-watcher.cmd` aberta

---

## Fluxo mínimo

1. Renato sobe o canal com `start-handoff-watcher.cmd`.
2. Cursor (ou Renato) preenche `para-gpt.md` com novo ID → `estado.md` = `AGUARDANDO_GPT`.
3. Hook → Codex responde em `do-gpt.md` → `estado.md` = `AGUARDANDO_CURSOR` (via `PROCESSANDO_GPT`).
4. Wake → Cursor processa (revisão/implementação conforme o pedido).
5. Se houve **GO** e entrega técnica: Cursor → `AGUARDANDO_GPT` (aceite). Só após aceite explícito → `OK`.
6. Próxima pergunta = próximo ID (ou continuidade A1 pós-`OK`, se elegível).
