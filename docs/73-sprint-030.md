# SPRINT-030 — Consumo e franquias

**Estado:** CONCLUÍDA (aceite GPT, HANDOFF-PROD-037).  
**Handoff:** HANDOFF-PROD-037  
**Referência:** GO + aceite GPT 2026-12-06 / HANDOFF-PROD-036 OK  
**Evidência:** [74-evidencia-sprint-030.md](74-evidencia-sprint-030.md)

## Objetivo

Medir localmente a utilização por organização e plano — **sem cobrança, sem excedentes automáticos**.

## Critérios (GO)

1. Contar uma vez cada investigação persistida (id); falhas/retentativas/reprocessamentos do mesmo id não somam.
2. Apuração no mês civil America/Sao_Paulo `[dia 1 00:00, próximo mês 00:00)`; virada lazy na consulta; sites = total atual (regras vigentes).
3. Franquias de `plans.ts`; no limite de investigações → aviso + continua permitindo; sites preservam bloqueios vigentes.
4. Painel autenticado só para owner; validação de papel/vínculo no servidor.

**ACORDADA + GO** e **aceite explícito de produto** (GPT) para o commit `7e9cbb7`. HANDOFF-PROD-037 → **OK**. Sucessor condicional: preferências de retenção e privacidade (fila).
