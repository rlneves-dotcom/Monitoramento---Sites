# Evidência SPRINT-053 — Exportação CSV do histórico de preferências de avisos

**Versão entregue:** branch `cursor/sprint-053-revisao-c931` (SHA no stamp abaixo)  
**Handoff:** HANDOFF-PROD-060 — AGUARDANDO_GPT (não OK)

## Artefatos

| Arquivo | Papel |
|---|---|
| `src/lib/alert-preference-history-export.ts` | `buildAlertPreferenceHistoryCsv`, listagem completa |
| `src/app/org/[orgId]/avisos/preferencias/csv/route.ts` | Download autenticado; noindex |
| `src/components/AlertPreferenceHistoryPanel.tsx` | CTA de exportação |
| `tests/alert-preference-history-export.test.ts` | Vazio; colunas; fórmulas; filename |

## Verificações (versão do stamp)

- `npx vitest run tests/alert-preference-history-export.test.ts tests/alert-preference-history.test.ts` — OK (**8**)
- `npx tsc --noEmit` — OK

## Parecer QA — APROVADO

Vazio só cabeçalho; escape/fórmulas; ordem colunas; siteId vazio legado; exportação sem limite de página.

## Parecer SegInfo — APROVADO

Membership; só histórico do usuário na org; autenticado/`noindex`; sem rede.

## Stamp SHA

_(preenchido no commit de entrega)_

## Fila

Reposta neste GO: **4** candidatas (acima do limiar ≤3). Sucessor condicional: destaque visual de avisos FP (elegível, **sem GO**).
