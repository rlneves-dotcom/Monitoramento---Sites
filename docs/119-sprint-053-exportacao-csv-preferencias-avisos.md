# SPRINT-053 — Exportação CSV do histórico de preferências de avisos

**Estado:** EM_VALIDAÇÃO (entrega técnica; aguarda aceite explícito de produto). HANDOFF-PROD-060.  
**Handoff:** HANDOFF-PROD-060, após OK HANDOFF-PROD-059 / SPRINT-052.  
**Referência:** evidência `120-evidencia-sprint-053.md`.

## Objetivo

Permitir o download local, em CSV, do histórico append-only de preferências de avisos, preservando os registros existentes.

## Escopo entregue

- Helper + rota `/org/[orgId]/avisos/preferencias/csv`; CTA no painel de histórico.
- Todo o histórico do usuário na org (sem limite de página); cabeçalho `createdAt,preferenceKey,previousValue,newValue,siteId`.
- Ordem mais recente → antigo; `siteId` vazio quando ausente; UTF-8 sem BOM; escape/fórmulas S039/S046.
- Fila reposta neste GO → **4** candidatas.

## Fora de escopo

Rede, CreateAgent, deploy, gasto, migration, exportar outros usuários, scanners.

## Restrições

Wake 60 min intacto. Aceite explícito de produto da versão stampada é requisito para OK.
