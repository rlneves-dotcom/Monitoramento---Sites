# SPRINT-030 — Consumo e franquias

**Estado:** ENTREGUE (aguardando aceite de produto). HANDOFF-PROD-037.  
**Handoff:** HANDOFF-PROD-037, após OK HANDOFF-PROD-036 / SPRINT-029.  
**Referência:** Roadmap fase 5; backlog #1; **ACORDADA + GO** em do-gpt.  
**Evidência:** [74-evidencia-sprint-030.md](74-evidencia-sprint-030.md)

## Objetivo

Medir localmente a utilização por organização e plano — **sem cobrança, sem excedentes automáticos**.

## Critérios (GO)

1. Contar uma vez cada investigação persistida (id); falhas/retentativas/reprocessamentos do mesmo id não somam.
2. Apuração no mês civil America/Sao_Paulo `[dia 1 00:00, próximo mês 00:00)`; virada lazy na consulta; sites = total atual (regras vigentes).
3. Franquias de `plans.ts`; no limite de investigações → aviso + continua permitindo; sites preservam bloqueios vigentes.
4. Painel autenticado só para owner; validação de papel/vínculo no servidor.

## Implementação

| Peça | Descrição |
|---|---|
| `src/lib/usage.ts` | Janela SP, contagem por id (`MaintenanceRecommendation`), `getOrgUsageView` (owner) |
| `OrgUsagePanel` + `/org/[orgId]/plano` | UI owner: consumo vs. franquia |

## Restrições

Wake 60 min. Sem CreateAgent/cobrança. OK só após aceite explícito de produto.
