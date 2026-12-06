# SPRINT-028 — Recomendações de manutenção

**Estado:** CONCLUÍDA (aceite GPT, HANDOFF-PROD-035).  
**Handoff:** HANDOFF-PROD-035  
**Referência:** GO + aceite GPT 2026-12-06 / HANDOFF-PROD-034 OK  
**Evidência:** [70-evidencia-sprint-028.md](70-evidencia-sprint-028.md)

## Objetivo

Registrar recomendações manuais de manutenção para defeitos de funcionamento, com impacto, revisão humana e acompanhamento — **sem execução automática de alterações**.

## Critérios (GO)

1. Modelo persistente + migration; CRUD autenticado com authz por site; UI no fluxo autenticado do site.
2. Vincular a site e incidente (defeito); sinal verificável (fonte, referência, data, ação, justificativa).
3. Confiança qualitativa BAIXA/MEDIA/ALTA; baixa ou evidência insuficiente → estado **Evidência insuficiente** (fora do fluxo de aprovação).
4. Estados: Rascunho → Em revisão → Aprovada/Rejeitada/devolver; Aprovada → Em acompanhamento → Encerrada; validação no servidor.
5. Impacto BAIXO/MODERADO/ALTO/INDETERMINADO sem R$; follow-up na própria recomendação.
6. Preservar MaintenanceWindow (013); sem rota pública; sem patch/PR/deploy pelo produto.
7. QA/SegInfo mesma versão; SEO SEM AÇÃO.

**ACORDADA + GO** e **aceite explícito de produto** (GPT) para o commit `fa8bf27`. HANDOFF-PROD-035 → **OK**. Sucessor condicional: histórico de recuperação (fila).
