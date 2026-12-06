# Evidência SPRINT-075 — Persistência do filtro unread/read da caixa

**Versão técnica (stamp):** branch `cursor/sprint-075-revisao-c931` @ `91ecf23`  
**SHA completo:** `91ecf239bf8d40b2b2c18276bafb8374524c347f`  
**Handoff:** HANDOFF-PROD-082 — AGUARDANDO_GPT (OK reservado ao aceite explícito de produto).

## Artefatos

| Arquivo | Papel |
|---|---|
| `src/lib/alerts.ts` | chave/parse/read/write; `buildAvisosHref` emite `filtro=all` |
| `src/components/AlertReadFilterSessionSync.tsx` | URL↔sessão; replace silencioso |
| `src/app/org/[orgId]/avisos/page.tsx` | Suspense + sync; link Todos com `filtro=all` |
| `tests/alert-read-filter-session.test.ts` | chave, all remove, isolamento, inválido |
| `tests/alert-site-filter.test.ts` | href com `filtro=all` |

## Verificações (versão `91ecf23`)

- `npx vitest run tests/alert-read-filter-session.test.ts tests/alert-site-filter.test.ts` — OK (**8**)
- `npx tsc --noEmit` — OK
- Código de entrega inalterado após o stamp

## Parecer QA — APROVADO @ `91ecf23`

URL vence; restore só unread/read; all remove; inválido → all; isolamento por org; siteId não persistido.

## Parecer SegInfo — APROVADO @ `91ecf23`

Só `sessionStorage`; valores all/unread/read; autenticado/`noindex`; try/catch; sem rede/probes/migration.

## Fila

**4** candidatas (acima do limiar ≤3). Sucessor condicional: persistência do filtro de site na caixa (elegível, **sem GO**).
