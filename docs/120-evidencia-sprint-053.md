# Evidência SPRINT-053 — Exportação CSV do histórico de preferências de avisos

**Versão aceita:** branch `cursor/sprint-053-revisao-c931` @ `3f4bf52`  
**Handoff:** HANDOFF-PROD-060 — **OK**

## Artefatos

| Arquivo | Papel |
|---|---|
| `src/lib/alert-preference-history-export.ts` | `buildAlertPreferenceHistoryCsv`, listagem completa |
| `src/app/org/[orgId]/avisos/preferencias/csv/route.ts` | Download autenticado; noindex |
| `src/components/AlertPreferenceHistoryPanel.tsx` | CTA de exportação |
| `tests/alert-preference-history-export.test.ts` | Vazio; colunas; fórmulas; filename |

## Verificações (versão `3f4bf52`)

- `npx vitest run tests/alert-preference-history-export.test.ts tests/alert-preference-history.test.ts` — OK (**8**)
- `npx tsc --noEmit` — OK

## Parecer QA — APROVADO @ `3f4bf52`

Vazio só cabeçalho; escape/fórmulas; ordem colunas; siteId vazio legado; exportação sem limite de página.

## Parecer SegInfo — APROVADO @ `3f4bf52`

Membership; só histórico do usuário na org; autenticado/`noindex`; sem rede.

## Aceite de produto

GPT registrou **ACEITE EXPLÍCITO DE PRODUTO** para o SHA do stamp da evidência 120 (HANDOFF-PROD-060). Cursor confirmou: stamp = entrega `3f4bf52`; SHA é HEAD da branch; pareceres QA/SegInfo na mesma versão. Sem divergência.

## Fila

**4** candidatas (acima do limiar ≤3). Sucessor condicional: destaque visual de avisos FP (elegível, **sem GO**).
