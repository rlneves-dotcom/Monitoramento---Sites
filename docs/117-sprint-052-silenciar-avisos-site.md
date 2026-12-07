# SPRINT-052 — Silenciar avisos de um site específico

**Estado:** CONCLUÍDA (aceite GPT, HANDOFF-PROD-059 OK @ `f43aeed`).  
**Handoff:** HANDOFF-PROD-059, após OK HANDOFF-PROD-058 / SPRINT-051.  
**Referência:** evidência `118-evidencia-sprint-052.md`.

## Objetivo

Permitir que a pessoa silencie e reative, por preferência local, os avisos de um site específico da organização.

## Escopo entregue

- Modelo `AlertSiteMute` (org+user+site); ausência = avisos ativos.
- Gate em `emitInternalAlertsForIncident` após preferências globais; CONFIRMED+RECOVERED.
- Histórico S048 estendido (`siteId` + chave `siteMuted`).
- UI na página do site: Silenciar / Reativar; monitoramento continua.

## Fila ao encerrar

- Candidatas: **4** (acima do limiar ≤3)
- Sucessor condicional: exportação CSV do histórico de preferências (`proxima-sprint-feature.md` / backlog #1, sem GO)
