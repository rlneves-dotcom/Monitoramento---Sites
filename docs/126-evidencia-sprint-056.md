# Evidência SPRINT-056 — Ordenação da lista de sites por saúde

**Versão aceita:** branch `cursor/sprint-056-implementacao-c931` @ `5f091b2`  
**Handoff:** HANDOFF-PROD-063 — **OK**

## Artefatos

| Arquivo | Papel |
|---|---|
| `src/lib/sites-health-filter.ts` | `sortSitesByHealthFailureFirst` (CONFIRMED_FAILURE primeiro, estável) |
| `src/app/org/[orgId]/sites/page.tsx` | Ordena lista base server-side antes do filtro S055 |
| `tests/sites-health-filter.test.ts` | Mista; estabilidade; vazia/unitária; herança do filtro |

## Verificações (versão `5f091b2`)

- `npx vitest run tests/sites-health-filter.test.ts` — OK (**9**)
- `npx tsc --noEmit` — OK

## Parecer QA — APROVADO @ `5f091b2`

Lista mista (CONFIRMED_FAILURE antes; Suspeito no grupo demais); estabilidade nos dois grupos; vazia/unitária/sem falhas; filtro S055 herda ordem da base.

## Parecer SegInfo — APROVADO @ `5f091b2`

Ordenação só sobre dados já autorizados via membership; autenticado/`noindex`; sem rede, probes, scanners ou novos endpoints.

## Aceite de produto

GPT registrou **ACEITE EXPLÍCITO DE PRODUTO** para o SHA do stamp da evidência 126 (HANDOFF-PROD-063). Cursor confirmou: stamp = entrega `5f091b2` (`5f091b2796b32126ca89835f5486c58dfa7aa5fb`); SHA é ancestral de HEAD da branch; pareceres QA/SegInfo na mesma versão; código de entrega inalterado após o stamp. Sem divergência.

## Fila

**4** candidatas (acima do limiar ≤3). Sucessor condicional: contagem de incidentes abertos no cabeçalho (elegível, **sem GO**).
