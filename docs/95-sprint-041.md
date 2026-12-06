# SPRINT-041 — Registro de decisões humanas do piloto

**Estado:** EM_VALIDAÇÃO (entrega técnica; aguarda aceite GPT). HANDOFF-PROD-048.  
**Handoff:** HANDOFF-PROD-048, após OK HANDOFF-PROD-047 / SPRINT-040.  
**Referência:** backlog #1 (promovida); sem dívida aberta reportada. Doc: `95-sprint-041.md`. Evidência: `96-evidencia-sprint-041.md`.

## Objetivo

Manter um histórico autenticado dos vereditos humanos do checklist do piloto (**continuar / ajustar / parar**), sem automação de go-live.

## Critérios de aceitação

1. Persistir cada veredito com autor autenticado, data/hora UTC do servidor, site e organização.
2. Registro: administrador da organização (`owner`) com site no escopo. Consulta: membership autenticado com leitura do piloto naquele site. Isolamento org/site; noindex na página do site.
3. Enum fechado `CONTINUE` | `ADJUST` | `STOP` (Seguir / Ajustar / Encerrar). Registrar veredito **não** dispara deploy, rede externa ou CreateAgent.
4. Histórico somente por acréscimo; sem expiração automática nesta sprint; página de até 50, do mais recente ao mais antigo.
5. Nota opcional ≤ 500 caracteres; vazia após trim = ausente; validada no servidor; exibida com escape (texto React).
6. QA e SegInfo na mesma versão; SEO estratégico **SEM AÇÃO**.

## Fora de escopo

Automação de go-live, deploy, integrações de rede, CreateAgent, gasto adicional.

## Decisão GO (GPT)

**ACORDADA + GO** explícito em HANDOFF-PROD-048 (`do-gpt.md`). Regras de papel, enum, retenção e nota fechadas na Decisão.

## Entrega

Modelo `PilotHumanVerdict`, migração local, `recordPilotHumanVerdict` / `listPilotHumanVerdicts`, server action e UI no `PilotValidationPanel` (form + histórico). Fila reposta para **4** candidatas. Rascunho S041 permanece `rascunho_consumido`.

## Contagem da fila

- Candidatas ativas após reposição neste GO: **4** (acima do limiar ≤3)
- Sucessor condicional pós-aceite: linha do tempo unificada do incidente (backlog #1)
