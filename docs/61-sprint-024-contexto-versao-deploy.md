# SPRINT-024 — Contexto de versão e deploy

**Estado:** CONCLUÍDA (aceite GPT, HANDOFF-PROD-031).  
**Handoff:** HANDOFF-PROD-031  
**Referência:** GO + aceite GPT 2026-12-06 / HANDOFF-PROD-030 OK  
**Evidência:** [62-evidencia-sprint-024.md](62-evidencia-sprint-024.md)

## Objetivo

Registrar metadados de versão e deploy fornecidos localmente pelo cliente, vinculados à organização e ao site. Usar os horários para contextualizar eventos observados. A proximidade temporal, por si só, não demonstra causalidade.

## Critérios (GO)

1. Modelo próprio em org+site, distinto de `IncidentEvidence.versionRef`.
2. Versão ≤80; horário do deploy com fuso explícito (UTC); origem Manual; notas ≤280; rejeitar URL/segredo.
3. Limite 100 ativos/site; soft-remove auditado; purge de conteúdo após 90 dias do deploy.
4. `requireMembership` + escopo org/site; painel autenticado; SEO técnico confirma.
5. Deploys ±24h do incidente; microcopy “Deploy registrado próximo ao horário do incidente.”; estados vazios; preservar evidências.

**ACORDADA + GO** e **aceite explícito de produto** (GPT). HANDOFF-PROD-031 → **OK**. Rascunho sucessor preservado (importação de registros de aplicação).
