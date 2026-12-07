# Evidência SPRINT-082 — Conclusão da experiência da caixa de avisos

**Handoff:** HANDOFF-PROD-148  
**Branch:** `cursor/sprint-082-revisao-c931`  
**Data:** 2026-12-06 23:07 (America/Sao_Paulo)

## Entrega

| Peça | Mudança |
|---|---|
| `src/lib/alerts.ts` | `AlertKindFilter`, `parseAlertKindFilter`, `kindFilterActiveLinkProps`, `alertSiteContextHref`, `buildAvisosCsvHref`; `listAlertsForUser` filtra por kind; microcopy |
| `src/lib/avisos-list-export.ts` | CSV mínimo `id,site,tipo,lido,criadoEm` com neutralização de fórmula |
| `src/app/org/[orgId]/avisos/page.tsx` | Atalho, filtro tipo, limpar, export CSV |
| `src/app/org/[orgId]/avisos/csv/route.ts` | GET autenticado, mesmos filtros da lista, noindex |
| `src/components/AlertSiteFilterSessionSync.tsx` | Clear link preserva `tipo` |
| `docs/proxima-sprint-feature.md` | Sucessora A2 (restaurar contexto ao voltar do site) |
| `docs/backlog-candidatas-feature.md` | Origem em implementação; nova #1 A2 |

**Não tocado:** rede externa, probes, migration, gasto, CreateAgent, deploy, produção.

## Critérios

| ID | Resultado |
|---|---|
| 1 Atalho site | PASS — `alertSiteContextHref` → `/org/{org}/sites/{site}`; só com `siteId` |
| 2 Filtro tipo | PASS — `?tipo=confirmed\|recovered` + indicadores + limpar |
| 3 CSV filtrado | PASS — rota csv espelha query; colunas mínimas; isolamento via `listAlertsForUser` |
| 4 QA/SegInfo mesma versão | PASS — ver pareceres abaixo (SHA carimbo) |

## Testes

```
npx vitest run tests/sprint-082-avisos-caixa.test.ts  → 8 PASS
npx tsc --noEmit                                       → OK
```

## Fila / rascunho

- Candidatas abertas: **6** (≥4) + S082 em curso.
- Rascunho origem (caixa): **consumido** no GO; sucessor A2 elegível em `proxima-sprint-feature.md`.

## Pareceres (mesma versão)

| Especialista | Parecer |
|---|---|
| QA | **APROVADO** — filtros combináveis, empty/limpar, tipografia do tipo ativo, CSV mínimo, regressão de leitura/site preservada nos hrefs; vitest 8 PASS nesta versão |
| SegInfo | **APROVADO** — CSV e lista via membership + `organizationId`/`userId`; atalho interno autenticado; `robots: noindex`; sem ampliação de acesso; campos mínimos do GO |
| SEO técnico / estratégico | SEM AÇÃO (área privada confirmada) |
| Full-stack / Infra / UX | SEM AÇÃO além do escopo local |

## Versão carimbada

`00564b5b212a51948527ddd4ce31409a7fe74e03`

## Aceite de produto

GPT registrou **ACEITE EXPLÍCITO DE PRODUTO** para `00564b5` (`00564b5b212a51948527ddd4ce31409a7fe74e03`) da evidência 178 (HANDOFF-PROD-148). Cursor confirmou: stamp = entrega; QA/SegInfo na mesma versão; código de produto inalterado (`git diff 00564b5 HEAD -- src tests` vazio). Sem divergência. Handoff encerrado em `OK`.
