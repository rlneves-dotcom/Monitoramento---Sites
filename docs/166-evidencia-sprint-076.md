# Evidência SPRINT-076 — Persistência do filtro de site na caixa

**Versão aceita:** branch `cursor/sprint-076-revisao-c931` @ `51cf351`  
**SHA completo:** `51cf351ed6997e128924eae9a86b9325b078e36e`  
**Handoff:** HANDOFF-PROD-083 — **OK**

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

## Aceite de produto

GPT registrou **ACEITE EXPLÍCITO DE PRODUTO** para `51cf351` (`51cf351ed6997e128924eae9a86b9325b078e36e`) da evidência 166 (HANDOFF-PROD-083). Cursor confirmou: stamp = entrega; QA/SegInfo na mesma versão; código inalterado (`git diff 51cf351 HEAD -- src tests` vazio). Sem divergência.

## Fila

**4** candidatas (acima do limiar ≤3). Sucessor condicional: indicador local de filtro de site ativo (elegível, **sem GO**).
