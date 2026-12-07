# SPRINT-031 — Preferências de retenção e privacidade

**Estado:** CONCLUÍDA (aceite GPT, HANDOFF-PROD-038).  
**Handoff:** HANDOFF-PROD-038  
**Referência:** GO + aceite GPT 2026-12-06 / HANDOFF-PROD-037 OK  
**Evidência:** [76-evidencia-sprint-031.md](76-evidencia-sprint-031.md)

## Objetivo

Exibir a política efetiva de retenção e privacidade em tela autenticada somente leitura para o owner — sem alterar prazos nem excluir dados.

## Critérios (GO)

1. Observações: 100 registros; app logs: 30 dias; version-deploy: 90 dias; evidências: ciclo do incidente.
2. Nenhuma categoria configurável; mesmas regras para orgs novas/existentes e dados já armazenados.
3. Sem alterar prazos, preferências editáveis, migration, purge ou exclusão retroativa.
4. Owner-only; authz no servidor; isolamento entre organizações.
5. UI distingue quantidade, prazo e ciclo de vida.

**ACORDADA + GO** e **aceite explícito de produto** (GPT) para o commit `fe452b0`. HANDOFF-PROD-038 → **OK**. Sucessor condicional: relatório gerencial (fila).
