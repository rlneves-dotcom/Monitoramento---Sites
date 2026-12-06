# Evidência SPRINT-059 — Indicador de atualidade na lista de sites

**Versão aceita:** branch `cursor/sprint-059-implementacao-c931` @ `d1b20ad`  
**SHA completo:** `d1b20ad558100c29247822d4ed0764d8751acb3b`  
**Handoff:** HANDOFF-PROD-066 — **OK**

## Artefatos (versão `d1b20ad`)

| Arquivo | Papel |
|---|---|
| `src/lib/health-home-summary.ts` | `freshnessBadgeClass` |
| `src/components/SiteHealthHomeSummary.tsx` | `ObservationFreshnessBadge` |
| `src/app/org/[orgId]/sites/page.tsx` | MISSING sem homeRow |
| `src/app/globals.css` | Estilos RECENT/STALE/MISSING |
| `tests/health-home-summary.test.ts` | Classes distintas; limiar 24h |

## Verificações (versão `d1b20ad`)

- `npx vitest run tests/health-home-summary.test.ts` — OK (**8**)
- `npx tsc --noEmit` — OK
- Código de entrega inalterado após o stamp

## Parecer QA — APROVADO @ `d1b20ad`

Três estados com classes distintas; MISSING ≠ STALE; limiar 24h preservado; MISSING em card sem homeRow.

## Parecer SegInfo — APROVADO @ `d1b20ad`

Só `/sites` autenticado/`noindex`; dados locais; sem rede/probes.

## Aceite de produto

GPT registrou **ACEITE EXPLÍCITO DE PRODUTO** para `d1b20ad` (`d1b20ad558100c29247822d4ed0764d8751acb3b`) da evidência 132 (HANDOFF-PROD-066). Cursor confirmou: stamp = entrega; QA/SegInfo na mesma versão; código inalterado. Sem divergência.

## Fila

**4** candidatas (acima do limiar ≤3). Sucessor condicional: contagem por estado no topo (elegível, **sem GO**).
