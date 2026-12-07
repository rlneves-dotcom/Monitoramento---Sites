# Evidência SPRINT-093 — Diálogo acessível ao desativar site

**Handoff:** HANDOFF-PROD-159  
**Branch:** `cursor/sprint-093-dialogo-a11y-c931`  
**Data:** 2026-12-07 00:27 (America/Sao_Paulo)

## Entrega

| Peça | Papel |
|---|---|
| `AccessibleConfirmDialog` + helpers | Modal a11y (foco Cancelar, trap, Escape) |
| `ConfirmDeactivateButton` | Sem `window.confirm` |

**Não tocado:** CreateAgent, gasto, rede, TeamMemberActions, AuthorizationActions.

## Critérios

| ID | Resultado |
|---|---|
| 1 Sem window.confirm | PASS — fonte + diálogo |
| 2 Foco / Tab / Escape | PASS — helpers + dialog (Cancelar primeiro no DOM de ações) |
| 3 ARIA / rótulos | PASS — dialog, aria-modal, labelledby/describedby |
| 4 Isolamento | PASS — só desativar site autenticado |
| QA/SegInfo | PASS — mesma versão |

## Testes

```
npx vitest run tests/sprint-093-dialogo-a11y.test.ts  → 4 PASS
npx tsc --noEmit → OK
```

## Fila / rascunho

- Sucessor A2: confirmações a11y em equipe/autorização.
- Candidatas abertas: **1** (aviso de reposição).

## Pareceres (mesma versão)

| Especialista | Parecer |
|---|---|
| QA | **APROVADO** — vitest + ausência de window.confirm |
| SegInfo | **APROVADO** — ação só após confirmação explícita; sem rede |
| UX | **APROVADO** — recorte desativar site |

## Versão carimbada

`e3e23e5b30c307366121db88006b7bf4a848089d`
