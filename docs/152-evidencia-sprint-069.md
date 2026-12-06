# Evidência SPRINT-069 — Persistência do filtro de saúde na sessão

**Versão aceita:** branch `cursor/sprint-069-revisao-c931` @ `4d169ae`  
**SHA completo:** `4d169ae25c2f2e9cd3dc7c92130aff781ed442d9`  
**Handoff:** HANDOFF-PROD-076 — **OK**

## Artefatos

| Arquivo | Papel |
|---|---|
| `src/lib/sites-health-filter.ts` | chave por org, parse, read/write sessionStorage |
| `src/components/SitesHealthFilter.tsx` | restore pós-mount; grava só na seleção do usuário |
| `src/app/org/[orgId]/sites/page.tsx` | passa `organizationId` |
| `tests/sites-health-filter.test.ts` | chave, ALL remove, isolamento org, inválido |

## Verificações (versão `4d169ae`)

- `npx vitest run tests/sites-health-filter.test.ts` — OK (**25**)
- `npx tsc --noEmit` — OK
- Código de entrega inalterado após o stamp

## Parecer QA — APROVADO @ `4d169ae`

Restore após reload (helpers); isolamento por orgId; ALL remove chave; ausente/inválido → ALL; gravação só na seleção (não no valor inicial SSR); freshness/busca/sort sem persistência.

## Parecer SegInfo — APROVADO @ `4d169ae`

Só `sessionStorage`; chave = orgId + valor = opção do filtro; sem dados sensíveis; autenticado/`noindex`; try/catch; sem rede/probes/migration.

## Aceite de produto

GPT registrou **ACEITE EXPLÍCITO DE PRODUTO** para `4d169ae` (`4d169ae25c2f2e9cd3dc7c92130aff781ed442d9`) da evidência 152 (HANDOFF-PROD-076). Cursor confirmou: stamp = entrega; QA/SegInfo na mesma versão; código inalterado (`git diff 4d169ae HEAD -- src tests` vazio). Sem divergência.

## Fila

**4** candidatas (acima do limiar ≤3). Sucessor condicional: atalho para avisos do site (elegível, **sem GO**).
