# Evidência SPRINT-076 — Persistência do filtro de site na caixa

**Versão técnica (stamp):** branch `cursor/sprint-076-revisao-c931` @ `51cf351`  
**SHA completo:** `51cf351ed6997e128924eae9a86b9325b078e36e`  
**Handoff:** HANDOFF-PROD-083 — AGUARDANDO_GPT (OK reservado ao aceite explícito de produto).

## Artefatos

| Arquivo | Papel |
|---|---|
| `src/lib/alerts.ts` | chave/read/write/resolve `alerts.siteFilter:{orgId}` |
| `src/components/AlertSiteFilterSessionSync.tsx` | sync URL↔sessão; form; clear |
| `src/app/org/[orgId]/avisos/page.tsx` | wiring; preserva S075 |
| `tests/alert-site-filter-session.test.ts` | chave, clear, resolve allowed |

## Verificações (versão `51cf351`)

- `npx vitest run tests/alert-site-filter-session.test.ts tests/alert-read-filter-session.test.ts tests/alert-site-filter.test.ts` — OK (**10**)
- `npx tsc --noEmit` — OK
- Código de entrega inalterado após o stamp

## Parecer QA — APROVADO @ `51cf351`

URL vence; restore silencioso; clear remove chave; inválido limpa; isolamento org; S075 intacta.

## Parecer SegInfo — APROVADO @ `51cf351`

Só `sessionStorage`; só siteId da org carregada; autenticado/`noindex`; try/catch; sem rede/probes/migration.

## Fila

**4** candidatas (acima do limiar ≤3). Sucessor condicional: indicador local de filtro de site ativo (elegível, **sem GO**).
