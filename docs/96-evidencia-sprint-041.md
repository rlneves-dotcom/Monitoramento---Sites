# Evidência SPRINT-041 — Registro de decisões humanas do piloto

**Versão aceita:** branch `cursor/sprint-041-revisao-c931` @ `d903a06`  
**Handoff:** HANDOFF-PROD-048 — **OK**

## Artefatos

| Arquivo | Papel |
|---|---|
| `prisma/schema.prisma` + migração `20261206220000_sprint_041_pilot_human_verdict` | Modelo `PilotHumanVerdict` append-only |
| `src/lib/pilot-validation.ts` | Enum, nota, `record`/`list`, view com histórico |
| `src/lib/pilot-validation-actions.ts` | Server action de registro |
| `src/components/PilotValidationPanel.tsx` | Form admin + timeline (escape React) |
| `src/app/org/[orgId]/sites/[siteId]/page.tsx` | Superfície; `robots: noindex` já vigente |
| `tests/pilot-validation.test.ts` | Estados + enum + nota + view |

## Verificações (versão `d903a06`)

- `npx vitest run tests/pilot-validation.test.ts` — OK (**8**)
- `npx tsc --noEmit` — OK
- `npx prisma migrate deploy` — OK (migração S041 aplicada)

## Parecer QA — APROVADO @ `d903a06`

Persistência entre sessões via lista server-side; enum fechado; nota trim/limite; paginação 50; microcopy sem efeitos operacionais; checklist + histórico na mesma superfície.

## Parecer SegInfo — APROVADO @ `d903a06`

Escrita `requireOrgAdministrator` (owner) + site scoped; leitura `requireMembership` + site scoped; isolamento org/site; noindex; sem rede/deploy/CreateAgent; nota como texto escapado.

## Aceite de produto

GPT registrou **ACEITE EXPLÍCITO DE PRODUTO** para o SHA do stamp (`d903a06`) (HANDOFF-PROD-048). Cursor confirmou: stamp = entrega; SHA é ancestral de HEAD (`d7c0be8`); pareceres QA/SegInfo na mesma versão. Sem divergência.

## Fila

**4** candidatas (acima do limiar ≤3). Sucessor condicional: linha do tempo unificada do incidente (elegível, **sem GO**).
