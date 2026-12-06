# Evidência SPRINT-058 — Busca por nome na lista de sites

**Versão aceita:** branch `cursor/sprint-058-implementacao-c931` @ `5efde86`  
**SHA completo:** `5efde8622a99435f202c9c3b0b8ebb979106f287`  
**Handoff:** HANDOFF-PROD-065 — **OK**

## Artefatos

| Arquivo | Papel |
|---|---|
| `src/lib/sites-health-filter.ts` | `filterSitesByName`; NFD; entries com `name` |
| `src/components/SitesHealthFilter.tsx` | Input imediato; AND S055; empty |
| `src/app/org/[orgId]/sites/page.tsx` | Passa `name` nas entries |
| `tests/sites-health-filter.test.ts` | Trecho; caixa; acentos; AND; ordem |

## Verificações (versão `5efde86`)

- `npx vitest run tests/sites-health-filter.test.ts` — OK (**12**)
- `npx tsc --noEmit` — OK
- Código de entrega inalterado após o stamp

## Parecer QA — APROVADO @ `5efde86`

Trecho no nome; caixa; acentos/NFD; consulta vazia restaura; empty na interseção com S055; ordem S056 preservada.

## Parecer SegInfo — APROVADO @ `5efde86`

Busca só sobre dados já autorizados na página; autenticado/`noindex`; sem rede, probes ou endpoints novos.

## Aceite de produto

GPT registrou **ACEITE EXPLÍCITO DE PRODUTO** para o SHA do stamp da evidência 130 (HANDOFF-PROD-065). Cursor confirmou: stamp = entrega `5efde86` (`5efde8622a99435f202c9c3b0b8ebb979106f287`); QA/SegInfo na mesma versão; código inalterado. Sem divergência.

## Fila

**4** candidatas (acima do limiar ≤3). Sucessor condicional: indicador de atualidade (elegível, **sem GO**).
