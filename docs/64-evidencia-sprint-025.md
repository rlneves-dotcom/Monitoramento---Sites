# Evidência SPRINT-025 — Importação de registros de aplicação

**Versão:** branch `cursor/sprint-025-revisao-c931` @ `d990744` (HANDOFF-PROD-032)  
**Data:** 2026-12-06 11:51 (America/Sao_Paulo); aceite produto 11:53 (America/Sao_Paulo)

## Entrega

| Peça | Descrição |
|---|---|
| Schema + migration | `AppLogImportBatch` + `AppLogImportRecord` em `Site` |
| `src/lib/app-log-import(.ts\|-actions)` | JSONL UTF-8; limites; rejeição URL/segredo; purge 30d + stub 30d |
| `AppLogImportPanel` | Colagem + upload autenticados; microcopy sem hospedagem |
| Isolamento | `requireMembership` + escopo org/site |
| Separação | Distinto de `IncidentEvidence` e `SiteVersionDeployContext` |

## Critérios (GO)

| Critério | Status |
|---|---|
| Só JSONL; timestamp ISO com fuso; level enum; message 1–500; sem campos extras | OK |
| 1 MiB/lote; 1000 regs; 2 KiB/linha; 10 lotes ativos; validação integral; teto concorrente | OK |
| Rejeita URL/segredo; erros só linha+categoria; sem arquivo bruto | OK |
| Retenção 30d; soft-remove inicia expurgo; stub metadados ≤30d pós-purge | OK |
| UI autenticada; microcopy sintético/redigido; sem nova rota pública | OK |
| QA/SegInfo mesma versão; SEO estratégico/técnico SEM AÇÃO (autenticado) | OK |

## Testes

- vitest → **141 passed** (6 novos)
- `tsc --noEmit` → OK
- migration `20261206200000_sprint_025_app_log_import` aplicada

## Pareceres (mesma versão)

| Especialista | Veredito |
|---|---|
| Full-stack | **APROVADO** |
| QA | **APROVADO** — formato, limites, categorias de erro sem payload |
| SegInfo | **APROVADO** — minimização; rejeição; isolamento; retenção/expurgo |
| UX/UI | **APROVADO** — microcopy fornecidos/redigidos, sem hospedagem |
| Infra | SEM AÇÃO |
| SEO estratégico | SEM AÇÃO |
| SEO técnico | SEM AÇÃO — autenticado; sem nova rota pública |
| Produto (GPT) | **APROVADO** — aceite explícito HANDOFF-PROD-032 (evidência 64) |

## Restrições

CreateAgent/deploy/gasto/rede/scanners/credenciais/hospedagem fora. Wake 60 min. Handoff **OK**. `proxima-sprint-feature.md` (painel de diagnóstico) preservado.
