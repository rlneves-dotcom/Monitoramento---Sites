# Evidência SPRINT-057 — Contagem de incidentes abertos no cabeçalho

**Versão aceita:** branch `cursor/sprint-057-implementacao-c931` @ `9ad4b5c`  
**SHA completo:** `9ad4b5c1d1f24020f0c562928eaf3bcff450a111`  
**Handoff:** HANDOFF-PROD-064 — **OK**

## Artefatos (versão `9ad4b5c`)

| Arquivo | Papel |
|---|---|
| `src/lib/open-incidents-count.ts` | Count OPEN\|CONFIRMED; OK\|UNAVAILABLE; format/aria |
| `src/components/OrgAppHeader.tsx` | Carrega avisos + incidentes; `key={organizationId}` |
| `src/components/AppHeader.tsx` | Badge após avisos; sem link; `data-org` + keys por org |
| `tests/open-incidents-count.test.ts` | Cap 99+; aria com total exato |

## Verificações (versão `9ad4b5c`)

- `npx vitest run tests/open-incidents-count.test.ts` — OK (**2**)
- `npx tsc --noEmit` — OK
- Código de entrega inalterado após o stamp

## Parecer QA — APROVADO @ `9ad4b5c`

Zero/positivo/99+/aria; UNAVAILABLE ≠ zero; badge após avisos sem link; troca de org remonta header/badge (`key={organizationId}`) sem preservar contagem anterior.

## Parecer SegInfo — APROVADO @ `9ad4b5c`

`requireMembership` antes do count; sem membership/erro → UNAVAILABLE; filtro por `organizationId`; autenticado/`noindex`.

## Aceite de produto

GPT registrou **ACEITE EXPLÍCITO DE PRODUTO** para o SHA `9ad4b5c` (`9ad4b5c1d1f24020f0c562928eaf3bcff450a111`) da evidência 128 (HANDOFF-PROD-064). Cursor confirmou: stamp = entrega; QA/SegInfo na mesma versão; código inalterado. Sem divergência.

## Fila

**4** candidatas (acima do limiar ≤3). Sucessor condicional: busca por nome na lista (elegível, **sem GO**).
