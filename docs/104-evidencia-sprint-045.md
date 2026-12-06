# Evidência SPRINT-045 — Comparação de saúde entre sites

**Versão entregue:** branch `cursor/sprint-045-revisao-c931` (SHA no stamp abaixo)  
**Handoff:** HANDOFF-PROD-052 — **AGUARDANDO_GPT** (aceite de produto pendente)

## Artefatos

| Arquivo | Papel |
|---|---|
| `src/lib/health-site-compare.ts` | Elegíveis, busca, seleção 2–4, microcopy |
| `src/components/SiteHealthComparePanel.tsx` | UI seleção + colunas lado a lado |
| `src/app/org/[orgId]/sites/comparar/page.tsx` | Painel dedicado; membership; noindex |
| `src/app/org/[orgId]/sites/page.tsx` | Link “Comparar saúde” |
| `tests/health-site-compare.test.ts` | Ordem; filtro; limite; empty copy |

## Verificações

- `npx vitest run tests/health-site-compare.test.ts` — OK (**3**)
- `npx tsc --noEmit` — OK

## Parecer QA — APROVADO

`<2` ativos; inativos fora; busca; limite 4; ordem de seleção; ausente/indisponível; `key` por org.

## Parecer SegInfo — APROVADO

Membership; só org ativa; noindex; dados locais; sem rede.

## SEO

Estratégico SEM AÇÃO; técnico SEM AÇÃO (autenticado / noindex).

## Fila

Reposta neste GO: candidata **Marcação local de falso positivo em alerta**. Contagem **4** (acima do limiar ≤3). Sucessor condicional pós-aceite: exportação CSV da linha do tempo.

## Stamp SHA

`SHA_PENDENTE` — preenchido no commit de entrega.
