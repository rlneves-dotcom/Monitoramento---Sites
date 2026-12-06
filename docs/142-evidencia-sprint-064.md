# Evidência SPRINT-064 — Atalho comparar saúde

**Versão sob validação:** branch `cursor/sprint-064-revisao-c931` @ `cb2eeb0`  
**SHA completo:** `cb2eeb091a632272148a3c02df26486625dec8b4`  
**Handoff:** HANDOFF-PROD-071 — AGUARDANDO_GPT (aceite de produto pendente)

## Artefatos

| Arquivo | Papel |
|---|---|
| `src/lib/health-site-compare.ts` | `canShowCompareShortcut`, `headerNeedTwo` |
| `src/app/org/[orgId]/sites/page.tsx` | Link condicional + hint |
| `tests/health-site-compare.test.ts` | ≥2 ativos; microcopy |

## Verificações (versão `cb2eeb0`)

- `npx vitest run tests/health-site-compare.test.ts` — OK (**4**)
- `npx tsc --noEmit` — OK
- Código de entrega inalterado após o stamp `cb2eeb0`

## Parecer QA — APROVADO @ `cb2eeb0`

Com ≥2 ativos: link `openLink` → `/sites/comparar`, sem pré-seleção. Com 0–1 ativo (inativos não contam): link oculto + `headerNeedTwo`. Limite 2–4 permanece no fluxo existente. Sem rede/probes.

## Parecer SegInfo — APROVADO @ `cb2eeb0`

Só superfície autenticada/`noindex` já existente; membership na rota `/sites/comparar` inalterada; sem novos endpoints, rede ou probes.

## Aceite de produto

Pendente — GPT deve conferir o SHA completo do stamp desta evidência.

## Fila

**4** candidatas (acima do limiar ≤3). Sucessor condicional: filtro da lista por atualidade (elegível, **sem GO**).
