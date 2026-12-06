# Evidência SPRINT-032 — Relatório gerencial

**Versão:** branch `cursor/sprint-032-revisao-c931` @ `f151e9a`  
**Handoff:** HANDOFF-PROD-039  

## Artefatos

| Arquivo | Papel |
|---|---|
| `src/lib/managerial-report.ts` | Contagens, ordenação, CSV, authz owner |
| `src/lib/availability-metrics.ts` | `productConclusiveCount` / `productUpCount` |
| `src/app/org/[orgId]/relatorio/page.tsx` | Seção gerencial (owner) |
| `src/app/org/[orgId]/relatorio/gerencial/csv/route.ts` | CSV admin-only; `X-Robots-Tag: noindex` |
| `tests/managerial-report.test.ts` | Taxa, ordenação, estados, CSV |

## Verificações

- `npx vitest run tests/managerial-report.test.ts tests/availability-metrics.test.ts tests/health-report.test.ts` — OK
- `npx tsc --noEmit` — OK

## Pareceres na entrega

| Especialista | Declaração |
|---|---|
| Full-stack | AÇÃO — UI/CSV + lib |
| Infra | SEM AÇÃO |
| QA | AÇÃO — conciliação/ordenação/estados (testes) |
| SegInfo | AÇÃO — owner-only página/CSV; isolamento; noindex |
| UX/UI | AÇÃO — microcopy sem R$/SLA |
| SEO estratégico | SEM AÇÃO |
| SEO técnico | SEM AÇÃO — autenticado / noindex |

## Fila

Candidatas após reposição: ver backlog (acima do limiar ≤3).

## Aceite

GPT aceitou explicitamente a versão `f151e9a`. HANDOFF-PROD-039 encerrado com **OK**.
