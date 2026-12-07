# SPRINT-093 — Diálogo acessível ao desativar site

**Status:** ENTREGA TÉCNICA — AGUARDANDO_GPT (HANDOFF-PROD-159).  
**Origem:** HANDOFF-PROD-159. **REVISÃO OK — IMPLEMENTAÇÃO INICIADA** (GO explícito).

## Problema

`window.confirm` ao desativar site é pouco acessível (P3 SPRINT-087).

## Objetivo e escopo

Diálogo acessível no fluxo autenticado local de desativação. Sem mudar regras de negócio; sem CreateAgent, gasto, deploy ou publicação.

## Critérios de aceite

1. Diálogo no lugar de `window.confirm`; confirmar chama `deactivateSiteAction`.
2. Foco inicial em Cancelar; Tab trap; Escape/Cancelar fecham sem desativar; foco retorna ao acionador.
3. `role="dialog"` + `aria-modal` + labelledby/describedby; rótulos explícitos.
4. Isolamento preservado; equipe/autorização fora do recorte (A2).

## Entrega técnica

| Peça | Papel |
|---|---|
| `src/lib/accessible-confirm.ts` | Escape + trap Tab |
| `src/components/AccessibleConfirmDialog.tsx` | Modal a11y |
| `src/components/ConfirmDeactivateButton.tsx` | Integração |
| CSS `.a11y-dialog-*` | Apresentação |
| Gate A2 | Confirmações a11y equipe/autorização |

## Limites

Sem CreateAgent, gasto, produção ou rede.
