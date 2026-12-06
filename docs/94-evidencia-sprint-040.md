# Evidência SPRINT-040 — Inventário de conectores locais

**Versão aceita:** branch `cursor/sprint-040-revisao-c931` @ `1c203cf`  
**Handoff:** HANDOFF-PROD-047 — **OK**

## Artefatos

| Arquivo | Papel |
|---|---|
| `src/lib/local-connector-inventory.ts` | Catálogo 8 itens; estados; authz admin |
| `src/components/LocalConnectorInventoryPanel.tsx` | UI nome + estado |
| `src/app/org/[orgId]/sites/[siteId]/page.tsx` | Superfície (só admin); noindex |
| `tests/local-connector-inventory.test.ts` | Ordem; CONFIGURADO/PRESENTE/AUSENTE |

## Verificações (versão `1c203cf`)

- `npx vitest run tests/local-connector-inventory.test.ts` — OK (**5**)
- `npx tsc --noEmit` — OK

## Parecer QA — APROVADO @ `1c203cf`

Ordem dos 8 itens; CONFIGURADO/PRESENTE/AUSENTE (parcial/desativado); só nome+estado; fontes locais.

## Parecer SegInfo — APROVADO @ `1c203cf`

`requireOrgAdministrator` / owner; isolamento org/site; noindex na página do site.

## Aceite de produto

GPT registrou **ACEITE EXPLÍCITO DE PRODUTO** para `1c203cf` (HANDOFF-PROD-047). SHA confirmado ancestral de HEAD.

## Fila

**4** candidatas (acima do limiar ≤3). Rascunho sucessora (decisões humanas do piloto) elegível, **sem GO**.
