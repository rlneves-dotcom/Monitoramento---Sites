# Evidência SPRINT-012 — Governança do handoff

**Versão:** branch `cursor/sprint-010-continuidade-c931` (HANDOFF-PROD-019)  
**Data:** 2026-12-05 23:59 (America/Sao_Paulo)

## Entrega

| Peça | Mudança |
|---|---|
| `docs/handoff/README.md` | Seção GO ≠ entrega ≠ OK |
| `docs/handoff/checklist-cursor.md` | Checklist operacional Cursor |
| `docs/handoff/continuidade-pos-aceite.md` | Marcadores `rascunho_consumido` / `adiar_encaminhamento` |
| `scripts/lib/handoff-continuity.ps1` | `Test-MayCloseHandoffAsOk`, `Test-TechnicalDeliveryStatus`, `Test-DraftBlocksContinuity` |
| `scripts/continue-after-ok.ps1` | Skip com motivo explícito no log |
| `scripts/tests/sprint-012-governance.ps1` | E2E administrativo sintético + parse |

## Critérios

| ID | Resultado |
|---|---|
| 1 GO≠OK | PASS — GO sozinho não fecha OK; entrega = AGUARDANDO_GPT |
| 2 Rascunho | PASS — marcadores explícitos; skip com motivo |
| 3 Ciclo E2E | PASS — ordem proposta→…→entrega→aceite→OK |
| 4 QA/SegInfo/parse | PASS — ParseFile + teste dedicado |

## Testes

- `scripts/tests/sprint-012-governance.ps1` → ALL PASS
- `scripts/tests/sprint-010-coalesce.ps1` → regressão esperada PASS
- Parser invoke/continue/lib → PARSE_OK

## Pareceres (mesma versão)

| Especialista | Veredito |
|---|---|
| Handoff-ops | **APROVADO** |
| QA | **APROVADO** |
| SegInfo | **APROVADO** — sem ampliar permissões |
| Full-stack / Infra / UX | SEM AÇÃO (escopo admin) |
| SEO estratégico / técnico | SEM AÇÃO |
| Produto (GPT) | **APROVADO** — aceite explícito HANDOFF-PROD-019 (mesma versão evidência 39) |

## Restrições

Wake 60 min / coalescência. Sem feature/CreateAgent/deploy/gasto.
