# Evidência SPRINT-047 — Anotações manuais no incidente

**Versão entregue:** branch `cursor/sprint-047-revisao-c931` (SHA no stamp abaixo)  
**Handoff:** HANDOFF-PROD-054 — AGUARDANDO_GPT (não OK)

## Artefatos

| Arquivo | Papel |
|---|---|
| `prisma/schema.prisma` + migration `20261206230000_sprint_047_incident_manual_note` | Modelo `IncidentManualNote` |
| `src/lib/incident-manual-notes.ts` | Normalize; list; create; membership + escopo |
| `src/lib/incident-manual-notes-actions.ts` | Server action + flash |
| `src/components/IncidentManualNotesPanel.tsx` | Formulário + lista |
| `src/components/DiagnosticPanel.tsx` | Integração no incidente |
| `tests/incident-manual-notes.test.ts` | vazio; limite 500; page size |

## Verificações (versão do stamp)

- `npx prisma migrate deploy` — OK (migration 047)
- `npx vitest run tests/incident-manual-notes.test.ts` — OK (**3**)
- `npx tsc --noEmit` — OK

## Parecer QA — APROVADO

Vínculo ao incidente; persistência append-only; trim/500; empty reject; lista ≤50 recentes; condition preservada (create não atualiza incidente).

## Parecer SegInfo — APROVADO

Membership na leitura e gravação; incidente no escopo org/site; rejeição cross-org/site (`INCIDENT_NOT_FOUND` / `FORBIDDEN_ORG`); página autenticada com noindex; sem rede.

## Stamp SHA

`9b20fce` — preenchido no commit de entrega.

## Fila

**4** candidatas (reposta no GO; acima do limiar ≤3). Sucessor condicional: histórico de preferências de avisos (elegível, **sem GO**).
