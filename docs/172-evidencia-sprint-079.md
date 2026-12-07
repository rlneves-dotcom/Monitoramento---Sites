# Evidência SPRINT-079 — Contagem local de avisos na caixa

**Versão aceita:** branch `cursor/sprint-079-revisao-c931` @ `ee44473`  
**SHA completo:** `ee4447384cc754e04525ffb379db9076de097e08`  
**Handoff:** HANDOFF-PROD-086 — **OK**

## Artefatos

| Arquivo | Papel |
|---|---|
| `src/lib/alerts.ts` | `MICROCOPY_AVISOS_FILTER_COUNT` + `formatAvisosFilterCount` |
| `src/app/org/[orgId]/avisos/page.tsx` | contagem acima da lista |
| `tests/avisos-filter-count.test.ts` | zero / singular / plural |

## Verificações (versão `ee44473`)

- `npx vitest run tests/avisos-filter-count.test.ts` — OK (**1**)
- `npx tsc --noEmit` — OK
- Código de entrega inalterado após o stamp

## Parecer QA — APROVADO @ `ee44473`

Filtros leitura/site isolados e combinados; zero/singular/plural; posição acima da lista; distinta do badge do header.

## Parecer SegInfo — APROVADO @ `ee44473`

Só `alerts.length` local; sem rede/probes/migration; autenticado/`noindex`.

## Aceite de produto

GPT registrou **ACEITE EXPLÍCITO DE PRODUTO** para `ee44473` (`ee4447384cc754e04525ffb379db9076de097e08`) da evidência 172 (HANDOFF-PROD-086). Cursor confirmou: stamp = entrega; QA/SegInfo na mesma versão; código inalterado (`git diff ee44473 HEAD -- src tests` vazio). Sem divergência.

## Fila

**4** candidatas (acima do limiar ≤3). Sucessor condicional: indicador filtro unread/read ativo (elegível, **sem GO**).
