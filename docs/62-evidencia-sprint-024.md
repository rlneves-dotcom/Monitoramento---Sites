# Evidência SPRINT-024 — Contexto de versão e deploy

**Versão:** branch `cursor/sprint-024-revisao-c931` @ `b8ba54d` (HANDOFF-PROD-031)  
**Data:** 2026-12-06 11:45 (America/Sao_Paulo); aceite produto 11:46 (America/Sao_Paulo)

## Entrega

| Peça | Descrição |
|---|---|
| Schema + migration | `SiteVersionDeployContext` ligado a `Site` (org+site) |
| `src/lib/version-deploy-context(.ts\|-actions)` | Validação 80/280; origem Manual; fuso→UTC; limite 100; soft-remove; purge 90d |
| `VersionDeployContextPanel` | Painel autenticado + deploys ±24h no incidente |
| Isolamento | `requireMembership` + escopo org/site em leitura/escrita/remoção |
| SEO | Autenticado na página do site; sem nova rota pública |

## Critérios (GO)

| Critério | Status |
|---|---|
| Modelo próprio ≠ `IncidentEvidence.versionRef` | OK |
| Versão ≤80; deploy com fuso explícito (UTC store); origem Manual; notas ≤280 | OK |
| Rejeita URL/credencial/segredo | OK |
| Limite 100 ativos/site; soft-remove auditado | OK |
| Purge de conteúdo após 90 dias do deploy (incl. removidos) | OK |
| Janela ±24h; ordenação por distância; empate = mais recente; microcopy GO | OK |
| Estados vazios (sem horário / janela vazia); evidências preservadas | OK |
| QA/SegInfo mesma versão; SEO estratégico SEM AÇÃO | OK |

## Testes

- vitest → **135 passed** (9 novos)
- `tsc --noEmit` → OK
- migration `20261206190000_sprint_024_version_deploy_context` aplicada

## Pareceres (mesma versão)

| Especialista | Veredito |
|---|---|
| Full-stack | **APROVADO** |
| QA | **APROVADO** — limites, bordas ±24h, estados vazios, regressão |
| SegInfo | **APROVADO** — rejeição URL/segredo; isolamento; purge de conteúdo |
| UX/UI | **APROVADO** — microcopy temporal ≠ causal |
| Infra | SEM AÇÃO |
| SEO estratégico | SEM AÇÃO |
| SEO técnico | **APROVADO** — autenticado; sem nova rota pública |
| Produto (GPT) | **APROVADO** — aceite explícito HANDOFF-PROD-031 (evidência 62) |

## Restrições

CreateAgent/deploy/gasto/rede/scanners/credenciais fora. Wake 60 min. Handoff **OK**. `proxima-sprint-feature.md` (importação de registros de aplicação) preservado.
