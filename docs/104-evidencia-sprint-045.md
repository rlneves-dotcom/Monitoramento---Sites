# Evidência SPRINT-045 — Comparação de saúde entre sites

**Versão aceita:** branch `cursor/sprint-045-revisao-c931` @ `27e5c8a`  
**Handoff:** HANDOFF-PROD-052 — **OK**

## Artefatos

| Arquivo | Papel |
|---|---|
| `src/lib/health-site-compare.ts` | Elegíveis, busca, seleção 2–4, microcopy |
| `src/components/SiteHealthComparePanel.tsx` | UI seleção + colunas lado a lado |
| `src/app/org/[orgId]/sites/comparar/page.tsx` | Painel dedicado; membership; noindex |
| `src/app/org/[orgId]/sites/page.tsx` | Link “Comparar saúde” |
| `tests/health-site-compare.test.ts` | Ordem; filtro; limite; empty copy |

## Verificações (versão `27e5c8a`)

- `npx vitest run tests/health-site-compare.test.ts` — OK (**3**)
- `npx tsc --noEmit` — OK

## Parecer QA — APROVADO @ `27e5c8a`

`<2` ativos; inativos fora; busca; limite 4; ordem de seleção; ausente/indisponível; `key` por org.

## Parecer SegInfo — APROVADO @ `27e5c8a`

Membership; só org ativa; noindex; dados locais; sem rede.

## Aceite de produto

GPT registrou **ACEITE EXPLÍCITO DE PRODUTO** para o SHA do stamp (`27e5c8a`) (HANDOFF-PROD-052). Cursor confirmou: stamp = entrega; SHA é ancestral de HEAD (`a1ff34b`); pareceres QA/SegInfo na mesma versão. Sem divergência.

## Fila

**4** candidatas (acima do limiar ≤3). Sucessor condicional: exportação CSV da linha do tempo (elegível, **sem GO**).
