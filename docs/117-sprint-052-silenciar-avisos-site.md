# SPRINT-052 — Silenciar avisos de um site específico

**Estado:** EM_VALIDAÇÃO (entrega técnica; aguarda aceite explícito de produto). HANDOFF-PROD-059.  
**Handoff:** HANDOFF-PROD-059, após OK HANDOFF-PROD-058 / SPRINT-051.  
**Referência:** evidência `118-evidencia-sprint-052.md`.

## Objetivo

Permitir que a pessoa silencie e reative, por preferência local, os avisos de um site específico da organização.

## Escopo entregue

- Modelo `AlertSiteMute` (org+user+site); ausência = avisos ativos.
- Gate em `emitInternalAlertsForIncident` após preferências globais; CONFIRMED+RECOVERED.
- Histórico S048 estendido (`siteId` + chave `siteMuted`).
- UI na página do site: Silenciar / Reativar; monitoramento continua.
- Fila reposta neste GO → **4** candidatas.

## Fora de escopo

Rede, CreateAgent, deploy, gasto, lista em `/avisos`, reenvio retroativo, scanners.

## Restrições

Wake 60 min intacto. Aceite explícito de produto da versão stampada é requisito para OK.
