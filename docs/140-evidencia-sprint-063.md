# Evidência SPRINT-063 — Exportação CSV da lista

**Versão aceita:** branch `cursor/sprint-063-revisao-c931` @ `a985ef5`  
**SHA completo:** `a985ef53a5c4dd28306d1f4602de0a50d7c212e6`  
**Handoff:** HANDOFF-PROD-070 — **OK**

## Artefatos

| Arquivo | Papel |
|---|---|
| `src/lib/sites-list-export.ts` | Builder CSV + listagem membership |
| `src/app/org/[orgId]/sites/csv/route.ts` | Download autenticado |
| `src/app/org/[orgId]/sites/page.tsx` | Link + hint |
| `tests/sites-list-export.test.ts` | Colunas, vazio, escape, fórmulas |

## Verificações (versão `a985ef5`)

- `npx vitest run tests/sites-list-export.test.ts` — OK (**5**)
- `npx tsc --noEmit` — OK
- Código de entrega inalterado após o stamp

## Parecer QA — APROVADO @ `a985ef5`

Ordem `Nome,URL,Classificação,Atualidade`; acentos UTF-8 sem BOM; escape de aspas/vírgulas/quebras; neutralização de fórmulas em todos os campos; vazio = só cabeçalho; exportação independente de busca/filtros; classificação/atualidade alinhadas aos rótulos da UI.

## Parecer SegInfo — APROVADO @ `a985ef5`

Rota: sessão obrigatória (401); membership (403 sem vínculo); escopo da org; `noindex`; sem rede/probes; URL intencional sem redação, com escape/fórmula; membro comum autorizado.

## Aceite de produto

GPT registrou **ACEITE EXPLÍCITO DE PRODUTO** para `a985ef5` (`a985ef53a5c4dd28306d1f4602de0a50d7c212e6`) da evidência 140 (HANDOFF-PROD-070). Cursor confirmou: stamp = entrega; QA/SegInfo na mesma versão; código inalterado. Sem divergência.

## Fila

**4** candidatas (acima do limiar ≤3). Sucessor condicional: atalho local para comparar saúde (elegível, **sem GO**).
