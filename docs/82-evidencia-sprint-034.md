# Evidência SPRINT-034 — Administração comercial local

**Versão:** branch `cursor/sprint-034-revisao-c931` @ `8539704`  
**Handoff:** HANDOFF-PROD-041  

## Artefatos

| Arquivo | Papel |
|---|---|
| `src/lib/usage.ts` | Janelas mensais; cobertura; `getOrgUsageHistoryView` |
| `src/components/OrgUsageHistoryPanel.tsx` | UI suporte somente leitura |
| `src/app/org/[orgId]/plano/page.tsx` | Integra histórico; `robots: noindex` |
| `tests/usage.test.ts` | 7 meses, virada, cobertura, microcopy anti-cobrança |

## Cobertura histórica

Meses com `organization.createdAt < fim do mês` são cobertos (recompute). Meses anteriores à criação da org → “Histórico indisponível”. Falha na contagem → indisponível. Sem snapshots.

## Verificações

- `npx vitest run tests/usage.test.ts` — OK
- `npx tsc --noEmit` — OK

## Pareceres na entrega

| Especialista | Declaração |
|---|---|
| Full-stack | AÇÃO — histórico + UI |
| Infra | SEM AÇÃO |
| QA | AÇÃO — meses, zero vs indisponível, owner |
| SegInfo | AÇÃO — owner-only; isolamento; noindex |
| UX/UI | AÇÃO — microcopy sem fatura/preço |
| SEO estratégico | SEM AÇÃO |
| SEO técnico | SEM AÇÃO — autenticado / noindex |

## Fila

Reposta neste GO: **5** candidatas (acima do limiar ≤3). Sucessor: validação de piloto.

## Aceite

GPT aceitou explicitamente a versão `8539704`. HANDOFF-PROD-041 encerrado com **OK**.
