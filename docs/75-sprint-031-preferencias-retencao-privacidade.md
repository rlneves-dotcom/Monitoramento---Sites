# SPRINT-031 — Preferências de retenção e privacidade

**Estado:** ENTREGUE (aguardando aceite de produto). HANDOFF-PROD-038.  
**Handoff:** HANDOFF-PROD-038, após OK HANDOFF-PROD-037 / SPRINT-030.  
**Referência:** backlog #1; **ACORDADA + GO** em do-gpt.  
**Evidência:** [76-evidencia-sprint-031.md](76-evidencia-sprint-031.md)

## Objetivo

Exibir a política efetiva de retenção e privacidade em tela autenticada somente leitura para o owner — sem alterar prazos nem excluir dados.

## Critérios (GO)

1. Observações: 100 registros; app logs: 30 dias; version-deploy: 90 dias; evidências: ciclo do incidente.
2. Nenhuma categoria configurável; mesmas regras para orgs novas/existentes e dados já armazenados.
3. Sem alterar prazos, preferências editáveis, migration, purge ou exclusão retroativa.
4. Owner-only; authz no servidor; isolamento entre organizações.
5. UI distingue quantidade, prazo e ciclo de vida.

## Implementação

| Peça | Descrição |
|---|---|
| `src/lib/retention-policy.ts` | Política efetiva a partir das constantes vigentes |
| `/org/[orgId]/retencao` | Tela autenticada somente leitura (owner) |

## Restrições

Wake 60 min. Sem CreateAgent. OK só após aceite explícito de produto.
