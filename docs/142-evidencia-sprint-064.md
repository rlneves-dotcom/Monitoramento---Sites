# Evidência SPRINT-064 — Atalho comparar saúde

**Versão aceita:** branch `cursor/sprint-064-revisao-c931` @ `cb2eeb0`  
**SHA completo:** `cb2eeb091a632272148a3c02df26486625dec8b4`  
**Handoff:** HANDOFF-PROD-071 — **OK**

## Artefatos

| Arquivo | Papel |
|---|---|
| `src/lib/health-site-compare.ts` | `canShowCompareShortcut`, `headerNeedTwo` |
| `src/app/org/[orgId]/sites/page.tsx` | Link condicional + hint |
| `tests/health-site-compare.test.ts` | ≥2 ativos; microcopy |

## Verificações (versão `cb2eeb0`)

- `npx vitest run tests/health-site-compare.test.ts` — OK (**4**)
- `npx tsc --noEmit` — OK
- Código de entrega inalterado após o stamp

## Parecer QA — APROVADO @ `cb2eeb0`

Com ≥2 ativos: link `openLink` → `/sites/comparar`, sem pré-seleção. Com 0–1 ativo: link oculto + `headerNeedTwo`. Limite 2–4 no fluxo existente. Sem rede/probes.

## Parecer SegInfo — APROVADO @ `cb2eeb0`

Só superfície autenticada/`noindex` já existente; membership na rota `/sites/comparar` inalterada; sem novos endpoints, rede ou probes.

## Aceite de produto

GPT registrou **ACEITE EXPLÍCITO DE PRODUTO** para `cb2eeb0` (`cb2eeb091a632272148a3c02df26486625dec8b4`) da evidência 142 (HANDOFF-PROD-071). Cursor confirmou: stamp = entrega; QA/SegInfo na mesma versão; código inalterado. Sem divergência.

## Fila

**4** candidatas (acima do limiar ≤3). Sucessor condicional: filtro da lista por atualidade (elegível, **sem GO**).
