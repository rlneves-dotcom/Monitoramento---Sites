# SPRINT-093 — Diálogo acessível ao desativar site

**Status:** EM_REVISÃO — parecer Cursor OK; **aguarda GO explícito** (HANDOFF-PROD-159).  
**Handoff:** HANDOFF-PROD-159  
**Branch:** `cursor/sprint-093-dialogo-a11y-c931`

## Problema

A SPRINT-087 registrou como P3 a baixa acessibilidade de `window.confirm` ao desativar um site.

## Objetivo e escopo

Padrão acessível de confirmação para desativação de site na área autenticada local. Sem mudar regras de negócio, isolamento, CreateAgent, gasto, deploy ou publicação.

## Critérios de aceite propostos

1. Diálogo acessível no lugar de `window.confirm`; confirmar aciona desativação vigente.
2. Foco inicial em Cancelar; Tab/Shift+Tab no diálogo; Cancelar e Escape fecham sem desativar; foco retorna ao acionador.
3. AT anuncia título e descrição; botões com rótulos explícitos.
4. Isolamento, autorização e rede existentes preservados.

## Parecer de revisão (Cursor)

**Viabilidade:** alta. Alvo claro: `src/components/ConfirmDeactivateButton.tsx` (único `window.confirm` do fluxo de desativar site). Outros `confirm` (equipe/autorização) **fora do recorte** desta sprint.

**Recorte pós-GO:** componente de diálogo modal acessível (role=`dialog`, `aria-modal`, `aria-labelledby`/`describedby`, focus trap, Escape) integrado a `ConfirmDeactivateButton`; testes de comportamento (abrir/fechar/confirmar/foco); sem alteração de actions de desativação.

**Especialistas (revisão):** QA / SegInfo / UX — SEM AÇÃO até GO.

**Sem dúvida bloqueante.** Proposta e GPT condicionam execução a **GO explícito** → Cursor não inicia `src/` até o GO.

## Limites

Sem CreateAgent, gasto, produção ou rede. Aceite final após entrega + QA/SegInfo.
