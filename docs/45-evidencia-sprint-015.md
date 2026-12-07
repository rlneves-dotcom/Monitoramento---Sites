# Evidência SPRINT-015 — Exportação CSV consolidada por organização

**Versão:** branch `cursor/sprint-015-revisao-c931` @ `719f845` (HANDOFF-PROD-022)  
**Data:** 2026-12-06 00:20 (America/Sao_Paulo); aceite produto 00:20 (America/Sao_Paulo)

## Entrega

| Peça | Descrição |
|---|---|
| `src/lib/health-report.ts` | `getOrgHealthExport`, `buildOrgHealthCsv`, limites, `site_name` no CSV |
| `src/app/org/[orgId]/relatorio/page.tsx` | UI autenticada; org vazia; bloqueio de limite |
| `src/app/org/[orgId]/relatorio/csv/route.ts` | GET CSV; 413 se limite; `X-Robots-Tag: noindex` |
| CTA | «Relatório CSV» em `/org/{orgId}/sites` |
| Testes | `tests/health-report.test.ts` (site + org + limites) |

## Limites (justificativa)

| Limite | Valor | Motivo |
|---|---|---|
| Sites | 50 | Geração síncrona local; cobre planos típicos sem paginação |
| Linhas de dados | 10 000 | ≈ 50×~200 linhas; acima disso memória/CPU local sobem sem streaming |

Excesso → erro completo (UI + HTTP 413); **sem** download parcial.

## Critérios

| Critério | Status |
|---|---|
| Membership + só `listSitesForOrg` | OK |
| Reuso relatório/CSV por site + `site_name` | OK |
| Mesmo período para todos os sites | OK |
| NO_DATA / ONLY_INCONCLUSIVE por site | OK |
| Org sem sites: cabeçalho + microcopy | OK |
| Limites sem parcial | OK |
| Sem decisionNote/evidenceRef/IDs internos | OK |
| Auth + noindex | OK |
| CSV por site (014) preservado | OK |
| SEO estratégico | SEM AÇÃO |
| SEO técnico | SEM AÇÃO |

## Testes

- vitest suite relacionada → **44 passed**
- `tsc --noEmit` → OK

## Pareceres (mesma versão)

| Especialista | Veredito |
|---|---|
| Full-stack | **APROVADO** |
| QA | **APROVADO** |
| SegInfo | **APROVADO** |
| UX/UI | **APROVADO** |
| Infra / SEO | SEM AÇÃO |
| Produto (GPT) | **APROVADO** — aceite explícito HANDOFF-PROD-022 (evidência 45) |

## Restrições

CreateAgent/deploy/gasto/rede/SLA/publicação fora. Wake 60 min. Handoff **OK**.
