# Evidência SPRINT-080 — Indicador do filtro de leitura

**Versão técnica (stamp):** branch `cursor/sprint-080-revisao-c931` @ `e4ccacb`  
**SHA completo:** `e4ccacbec56076567338a4ffe7db1024bb0dec9a`  
**Handoff:** HANDOFF-PROD-087 — AGUARDANDO_GPT (OK reservado ao aceite explícito de produto).

## Artefatos

| Arquivo | Papel |
|---|---|
| `src/lib/alerts.ts` | `readFilterActiveLinkProps` |
| `src/app/org/[orgId]/avisos/page.tsx` | props nos três links |
| `tests/read-filter-active-link.test.ts` | único ativo + tipografia |

## Verificações (versão `e4ccacb`)

- `npx vitest run tests/read-filter-active-link.test.ts` — OK (**1**)
- `npx tsc --noEmit` — OK
- Código de entrega inalterado após o stamp

## Parecer QA — APROVADO @ `e4ccacb`

Três filtros; troca; lista vazia; um único `aria-current`; destaque tipográfico; destinos preservados.

## Parecer SegInfo — APROVADO @ `e4ccacb`

Só UI local; autenticado/`noindex`; sem rede/probes/migration.

## Fila

**3** candidatas (limiar). **Marco Renato:** repor ≥1 antes da próxima promoção (não bloqueou este GO).
