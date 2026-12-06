# Evidência SPRINT-038 — Resumo de saúde na home autenticada

**Versão verificada:** branch `cursor/sprint-038-revisao-c931` @ `dc4c0cb`  
**Handoff:** HANDOFF-PROD-045  

## Artefatos

| Arquivo | Papel |
|---|---|
| `src/lib/health-home-summary.ts` | Freshness 24h UTC; divergências incidente/fontes |
| `src/lib/health.ts` | `latestBySource` em `SiteHealthSummary` |
| `src/components/SiteHealthHomeSummary.tsx` | UI condensada por site |
| `src/app/org/[orgId]/sites/page.tsx` | Superfície `/org/[orgId]/sites` |
| `tests/health-home-summary.test.ts` | Recente/limite/stale/missing/divergências |

## Verificações (mesma versão `dc4c0cb`)

- `npx vitest run tests/health-home-summary.test.ts tests/pilot-validation.test.ts` — OK (**12**)
- `npx tsc --noEmit` — OK

## Parecer QA (conclusivo) — SHA `dc4c0cb`

| Item | Resultado |
|---|---|
| Janela 24h UTC, limite inclusive → RECENT | OK — teste dedicado |
| Além de 24h → STALE + horário da última | OK |
| Sem observação → MISSING | OK |
| Lacuna ≠ classificação saudável/indisponível | OK — `classificationCode` null em MISSING; STALE mantém classificação histórica |
| Divergência LOCAL × SYNTHETIC | OK |
| Divergência incidente ativo × observação saudável | OK — incidente permanece; obs não encerra |
| Ausência de probe sob demanda no resumo | OK — `buildSiteHealthHomeRow` / UI só leem dados já em `getOrgHealthSummaries` |

**Veredito QA:** APROVADO na versão `dc4c0cb`. Sem falhas bloqueantes.

## Parecer SegInfo (conclusivo) — SHA `dc4c0cb`

| Item | Resultado |
|---|---|
| Autorização da rota | OK — `getCurrentUser` + `requireMembership` |
| Dados escopados por organização | OK — `getOrgHealthSummaries(userId, orgId)` |
| Isolamento entre organizações | OK — membership + queries com `organizationId` |
| noindex | OK — `robots: { index: false, follow: false }` em `/org/[orgId]/sites` |

**Veredito SegInfo:** APROVADO na versão `dc4c0cb`. Sem falhas bloqueantes.

## Pareceres agregados

| Especialista | Declaração |
|---|---|
| Full-stack | ENTREGUE |
| Infra | SEM AÇÃO |
| QA | APROVADO — `dc4c0cb` |
| SegInfo | APROVADO — `dc4c0cb` |
| UX/UI | ENTREGUE |
| SEO estratégico | SEM AÇÃO |
| SEO técnico | SEM AÇÃO — autenticado / noindex |

## Fila

**4** candidatas (acima do limiar ≤3). Sucessor: exportação de evidências (rascunho elegível, sem GO).

## Aceite

QA e SegInfo aprovam a mesma versão `dc4c0cb`. Produto pode emitir **aceite explícito**. **OK** só após esse aceite.
