# Evidência SPRINT-070 — Atalho local para avisos do site

**Versão entregue:** branch `cursor/sprint-070-revisao-c931` @ `fe55507`  
**SHA completo:** `fe5550763194e4a195810adcafb6e8a539176532`  
**Handoff:** HANDOFF-PROD-077 — AGUARDANDO_GPT (aceite de produto pendente)

## Artefatos

| Arquivo | Papel |
|---|---|
| `src/lib/alerts.ts` | `siteListAlertsLink`, `siteListAlertsLinkLabel` |
| `src/app/org/[orgId]/sites/page.tsx` | Link **Ver avisos** nas actions (ativos/inativos) |
| `tests/alert-site-filter.test.ts` | rótulo/a11y + href só com `siteId` |

## Verificações (versão `fe55507`)

- `npx vitest run tests/alert-site-filter.test.ts` — OK (**5**)
- `npx tsc --noEmit` — OK
- Código de entrega inalterado após o stamp

## Parecer QA — APROVADO @ `fe55507`

Link nas actions; ativos e inativos; rótulo **Ver avisos**; `aria-label` começa com o rótulo; `buildAvisosHref` só com `siteId`; empty state da caixa permanece o existente.

## Parecer SegInfo — APROVADO @ `fe55507`

Destino autenticado/`noindex`; query só com ID do site; sem rede/probes/novos endpoints/migration.

## Aceite de produto

Pendente — exige aceite explícito de produto para o SHA completo acima nesta evidência 154 (HANDOFF-PROD-077). Cursor não fecha OK sem esse aceite.

## Fila

**4** candidatas (acima do limiar ≤3). Reposição neste GO: **Contagem local de avisos não lidos no card do site**. Sucessor condicional: persistência do filtro de atualidade (elegível, **sem GO**).
