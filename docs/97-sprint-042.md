# SPRINT-042 — Linha do tempo unificada do incidente

**Estado:** CONCLUÍDA (aceite GPT, HANDOFF-PROD-049 OK @ `0a74a8f`).  
**Handoff:** HANDOFF-PROD-049, após OK HANDOFF-PROD-048 / SPRINT-041.  
**Referência:** evidência `98-evidencia-sprint-042.md`.

## Objetivo

Permitir que a pessoa que revisa um incidente acompanhe, em uma única sequência cronológica, as observações, evidências e avisos já disponíveis localmente para aquele incidente.

## Escopo entregue

- Merge local: observações do site no intervalo `[startedAt, recoveredAt|now]`, evidências ativas, avisos do viewer.
- Ordem `at ASC` → tipo (obs → evidência → aviso) → `id`; empty state; sem seção “sem horário”.
- Superfície: `IncidentTimelinePanel` no painel de diagnóstico; membership + escopo; noindex.
- Sem migration, rede ou causalidade automática.

## Fila ao encerrar

- Candidatas: **4** (acima do limiar ≤3)
- Sucessor condicional: filtro de avisos por site (`proxima-sprint-feature.md` / backlog #1, sem GO)
