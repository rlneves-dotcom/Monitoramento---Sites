# Evidência SPRINT-039 — Exportação de evidências do incidente

**Versão verificada:** branch `cursor/sprint-039-revisao-c931` @ `59ca164`  
**Handoff:** HANDOFF-PROD-046  

## Artefatos

| Arquivo | Papel |
|---|---|
| `src/lib/incident-evidence-export.ts` | CSV UTF-8; sanitização; authz admin (owner) |
| `src/app/org/[orgId]/sites/[siteId]/evidencias/[incidentId]/csv/route.ts` | GET autenticado; noindex |
| `src/components/IncidentEvidencePanel.tsx` | CTA só para administrador |
| `tests/incident-evidence-export.test.ts` | Redação; fórmulas; isHypothesis |

## Verificações (mesma versão `59ca164`)

- `npx vitest run tests/incident-evidence-export.test.ts` — OK (**5**)
- `npx tsc --noEmit` — OK

## Parecer QA (conclusivo) — SHA `59ca164`

| Item | Resultado |
|---|---|
| CSV UTF-8 com header e linhas | OK — `buildIncidentEvidenceCsv` |
| Só evidências ativas (`removedAt: null`) | OK — filtro em `getIncidentEvidenceExport` |
| Coluna `isHypothesis` em todas as linhas | OK — teste dedicado |
| Redação URL/segredo (incl. legados) | OK — `sanitizeExportText` → `[REDACTED]` |
| Neutralização de fórmulas + escape CSV | OK — testes `=HYPERLINK` / aspas |
| CTA visível só para administrador | OK — `canExport` / `isOrgAdministrator` |

**Veredito QA:** APROVADO na versão `59ca164`. Sem falhas bloqueantes.

## Parecer SegInfo (conclusivo) — SHA `59ca164`

| Item | Resultado |
|---|---|
| Auth no servidor para owner | OK — `getCurrentUser` + `requireOrgAdministrator` |
| Recusa sem autorização | OK — 401 unauth; 403 `FORBIDDEN_ROLE` / org |
| Isolamento org / site / incidente | OK — query e `INCIDENT_NOT_FOUND` no escopo |
| `X-Robots-Tag: noindex` no download | OK — header na rota CSV |

**Veredito SegInfo:** APROVADO na versão `59ca164`. Sem falhas bloqueantes.

## Pareceres agregados

| Especialista | Declaração |
|---|---|
| Full-stack | ENTREGUE |
| Infra | SEM AÇÃO |
| QA | APROVADO — `59ca164` |
| SegInfo | APROVADO — `59ca164` |
| UX/UI | ENTREGUE |
| SEO estratégico | SEM AÇÃO |
| SEO técnico | SEM AÇÃO — autenticado / noindex |

## Fila

**4** candidatas (acima do limiar ≤3). Sucessor: inventário de conectores locais (rascunho elegível, sem GO).

## Aceite

QA e SegInfo aprovam a mesma versão `59ca164`. Produto pode emitir **aceite explícito**. **OK** só após esse aceite.
