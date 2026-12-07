# Evidência SPRINT-084 — Jornada integrada de demonstração do MVP

**Handoff:** HANDOFF-PROD-150  
**Branch:** `cursor/sprint-084-revisao-c931`  
**Data:** 2026-12-06 23:22 (America/Sao_Paulo)

## Entrega

| Peça | Mudança |
|---|---|
| `src/lib/mvp-demo-journey.ts` | 8 marcos, prepare, view, coerência, lacunas, relatório |
| `src/lib/mvp-demo-journey-actions.ts` | Action autenticada de preparação |
| `src/app/org/[orgId]/jornada-mvp/page.tsx` | Hub guiado (noindex) |
| `src/app/org/[orgId]/sites/page.tsx` | Atalho **Jornada MVP** |
| `docs/proxima-sprint-feature.md` | Sucessor A2 (backup/restauração) |

**Não tocado:** CreateAgent, gasto, produção, rede externa, migration.

## Critérios

| ID | Resultado |
|---|---|
| 1 Oito marcos / papéis | PASS — hub lista marcos com dica operador/revisor; site PENDING_REVIEW para auth real |
| 2 Coerência + relatório | PASS — checagens obs↔incidente↔recuperação↔relatório; resumo final |
| 3 Lacunas por marco | PASS — registry com marco/observado/impacto (probe bypass + evidência vazia pós-seed) |
| 4 Isolamento org | PASS — `requireMembership` + checagem documentada; libs filtradas por organizationId |
| QA/SegInfo | PASS — mesma versão abaixo |

## Testes

```
npx vitest run tests/sprint-084-jornada-mvp.test.ts  → 4 PASS
npx tsc --noEmit → OK
```

## Fila / rascunho

- Candidatas abertas: **5** (limiar = aviso).
- Origem consumida no GO; sucessor A2 elegível (recuperação/continuidade).

## Pareceres (mesma versão)

| Especialista | Parecer |
|---|---|
| QA | **APROVADO** — marcos, coerência, lacunas e microcopy cobertos; vitest 4 PASS |
| SegInfo | **APROVADO** — prepare/view exigem membership; área noindex; sem ampliação de acesso |
| SEO | SEM AÇÃO |

## Versão carimbada

`22debf0bd4a9ff6b3972862da63187bab2cefe5e`

## Aceite de produto

GPT registrou **ACEITE EXPLÍCITO DE PRODUTO** para `22debf0` (`22debf0bd4a9ff6b3972862da63187bab2cefe5e`) da evidência 182 (HANDOFF-PROD-150). Cursor confirmou: stamp = entrega; QA/SegInfo na mesma versão; código de produto inalterado (`git diff 22debf0 HEAD -- src tests` vazio). Sem divergência. Handoff encerrado em `OK`.
