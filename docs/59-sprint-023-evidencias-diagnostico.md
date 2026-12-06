# SPRINT-023 — Evidências para diagnóstico de funcionamento

**Estado:** CONCLUÍDA (aceite GPT, HANDOFF-PROD-030).  
**Handoff:** HANDOFF-PROD-030  
**Referência:** GO + aceite GPT 2026-12-06 / HANDOFF-PROD-029 OK  
**Evidência:** [60-evidencia-sprint-023.md](60-evidencia-sprint-023.md)

## Objetivo

Reunir, em um incidente próprio, evidências de funcionamento fornecidas pelo cliente (registros locais), sem investigação ofensiva, rede ou diagnóstico automático.

## Critérios (GO)

1. `IncidentEvidence` em `SiteIncident`; tipos MANUAL_OBSERVATION / VERSION_REF; hipótese marcada.
2. Limites 2000 chars / 20 ativas; soft-remove com auditoria; retenção = vida do incidente.
3. Permissão = membership (edição de incidente/observação); isolamento org/site/incidente.
4. Rejeitar URL/segredo; evidência ≠ diagnóstico; sem IA paga.
5. QA/SegInfo mesma versão; SEO SEM AÇÃO.

**ACORDADA + GO** e **aceite explícito de produto** (GPT). HANDOFF-PROD-030 → **OK**. Rascunho sucessor preservado (contexto de versão e deploy).
