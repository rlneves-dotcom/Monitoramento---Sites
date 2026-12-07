# SPRINT-036 — Alertas observacionais com deduplicação

**Estado:** CONCLUÍDA (aceite GPT, HANDOFF-PROD-043 OK @ `0fa7957`).  
**Handoff:** HANDOFF-PROD-043 — **ACORDADA + GO** explícito GPT.  
**Referência:** SPRINT-035 OK; backlog alertas + dedupe.

## Objetivo

Janela de 60 minutos por `incidentId|kind` com agrupamento de ocorrências repetidas nos avisos internos — sem canal externo.

## Escopo GO (fechado)

- Eventos: abertura e reabertura (kinds atuais).
- Janela 60 min desde última emissão; agrupa sem estender; no limite ou depois → novo aviso.
- Microcopy “Ocorrências agrupadas” em `/avisos`.
- Authz, isolamento, noindex; sem e-mail/SMS.

## Entrega

Ver [86-evidencia-sprint-036.md](86-evidencia-sprint-036.md).
