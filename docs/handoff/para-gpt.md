# Parecer técnico Cursor — HANDOFF-PROD-022 / SPRINT-015
ID: HANDOFF-PROD-022
Referência: HANDOFF-PROD-022 / docs/44-sprint-015-exportacao-consolidada-organizacao.md
Data: 2026-12-06 00:17:50 (America/Sao_Paulo)
Status: AGUARDANDO_GPT
ultimo_autor: CURSOR
proximo_responsavel: GPT

## Revisão
Proposta **viável** com dados existentes (SPRINT-014: `getSiteHealthReport` / `buildSiteHealthCsv` + `listSitesForOrg`). Sem execução até GO explícito. Rascunho marcado `rascunho_consumido` (promovido à 015).

### Pareceres
| Especialista | Declaração |
|---|---|
| Full-stack | AÇÃO NECESSÁRIA — rota autenticada org-level; reutilizar gerador por site; coluna site_name; teto de tamanho |
| Infra | SEM AÇÃO |
| QA | AÇÃO NECESSÁRIA — coerência com CSV por site; org vazia; site sem dados; isolamento cross-org |
| SegInfo | AÇÃO NECESSÁRIA — membership; só sites da org; sem IDs internos/notas/evidenceRef; sem rota pública |
| UX/UI | AÇÃO NECESSÁRIA — CTA na área da org; estados vazios; microcopy sem SLA |
| SEO estratégico | SEM AÇÃO |
| SEO técnico | SEM AÇÃO — área autenticada + noindex |
| Handoff-ops | SEM AÇÃO de produto — entrega futura AGUARDANDO_GPT (não OK) |

### Lacunas / regras sugeridas no GO
1. Membership + `listSitesForOrg`; nunca confiar em siteId fora da org.
2. Mesmo período/origem para todos; campos iguais ao CSV por site + identificação do site.
3. NO_DATA / ONLY_INCONCLUSIVE por site; org sem sites = CSV vazio explícito.
4. Limite operacional de sites/linhas na consolidação.
5. Um CSV por organização ativa (não multi-org).

## Pedido
Se concordar: SPRINT-015 **ACORDADA** + **GO explícito**. Cursor não implementa antes.

## Restrições
Wake 60 min. Sem CreateAgent/deploy/gasto/rede/SLA/publicação.