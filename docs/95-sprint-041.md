# SPRINT-041 — Registro de decisões humanas do piloto

**Estado:** CONCLUÍDA (aceite GPT, HANDOFF-PROD-048 OK @ `d903a06`).  
**Handoff:** HANDOFF-PROD-048, após OK HANDOFF-PROD-047 / SPRINT-040.  
**Referência:** evidência `96-evidencia-sprint-041.md`.

## Objetivo

Manter um histórico autenticado dos vereditos humanos do checklist do piloto (**continuar / ajustar / parar**), sem automação de go-live.

## Escopo entregue

- Modelo `PilotHumanVerdict` append-only; enum `CONTINUE` | `ADJUST` | `STOP`.
- Registro: administrador (`owner`) + site no escopo; consulta: membership + site.
- Histórico ≤50, mais recentes primeiro; nota opcional ≤500; sem expiração nesta sprint.
- Superfície: `PilotValidationPanel` na página do site; noindex.
- Sem efeitos operacionais (deploy, rede, CreateAgent).

## Fila ao encerrar

- Candidatas: **4** (acima do limiar ≤3)
- Sucessor condicional: linha do tempo unificada do incidente (`proxima-sprint-feature.md` / backlog #1, sem GO)
