# SPRINT-028 — Recomendações de manutenção

**Estado:** ENTREGUE (aguardando aceite de produto). HANDOFF-PROD-035.  
**Handoff:** HANDOFF-PROD-035, após OK HANDOFF-PROD-034 / SPRINT-027.  
**Referência:** Roadmap fase 4; backlog #1; **ACORDADA + GO** em do-gpt.  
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

## Implementação

| Peça | Descrição |
|---|---|
| `MaintenanceRecommendation` | Prisma + migration `20261206210000_sprint_028_…` |
| `src/lib/maintenance-recommendation.ts` | Regras de estado, CRUD, follow-up |
| Actions + `MaintenanceRecommendationPanel` | Página autenticada do site |

## Contagem da fila

- Candidatas ativas: **7**
- Limiar (≤ 3): acima
- Sucessor pós-aceite: histórico de recuperação

## Restrições

Wake 60 min. Sem CreateAgent. OK só após aceite explícito de produto.
