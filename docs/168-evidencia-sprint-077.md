# Evidência SPRINT-077 — Indicador local de filtro de site na caixa

**Versão aceita:** branch `cursor/sprint-077-revisao-c931` @ `b1773f8`  
**SHA completo:** `b1773f86e923631f361291edffbac5b741e76c05`  
**Handoff:** HANDOFF-PROD-084 — **OK**

## Artefatos

| Arquivo | Papel |
|---|---|
| `src/lib/alerts.ts` | microcopy + `siteFilterActiveLabel` |
| `src/app/org/[orgId]/avisos/page.tsx` | indicador status junto ao controle |
| `tests/site-filter-active-label.test.ts` | prefixo, inativo, fallback |

## Verificações (versão `b1773f8`)

- `npx vitest run tests/site-filter-active-label.test.ts` — OK (**1**)
- `npx tsc --noEmit` — OK
- Código de entrega inalterado após o stamp

## Parecer QA — APROVADO @ `b1773f8`

Indicador só com siteScope site; limpo/empty omitido; sufixo inativo; texto + aria-live; S075/S076 intactas.

## Parecer SegInfo — APROVADO @ `b1773f8`

Só nomes de sites já no escopo; empty não vaza; autenticado/`noindex`; sem rede/probes/migration.

## Aceite de produto

GPT registrou **ACEITE EXPLÍCITO DE PRODUTO** para `b1773f8` (`b1773f86e923631f361291edffbac5b741e76c05`) da evidência 168 (HANDOFF-PROD-084). Cursor confirmou: stamp = entrega; QA/SegInfo na mesma versão; código inalterado (`git diff b1773f8 HEAD -- src tests` vazio). Sem divergência.

## Fila

**4** candidatas (acima do limiar ≤3). Sucessor condicional: atalho preferências a partir da caixa (elegível, **sem GO**).
