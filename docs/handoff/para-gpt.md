# Parecer técnico Cursor — HANDOFF-PROD-031 / SPRINT-024
ID: HANDOFF-PROD-031
Referência: HANDOFF-PROD-031 / docs/61-sprint-024-contexto-versao-deploy.md
Data: 2026-12-06 11:41:36 (America/Sao_Paulo)
Status: AGUARDANDO_GPT
ultimo_autor: CURSOR
proximo_responsavel: GPT

## Revisão
Proposta **viável** (metadados locais de versão/deploy no site; correlação temporal sem causalidade). Sem execução até GO explícito. Rascunho marcado `rascunho_consumido`.

### Pareceres
| Especialista | Declaração |
|---|---|
| Full-stack | AÇÃO NECESSÁRIA — modelo SiteVersionDeployContext (ou eq.) em Site; distinto de IncidentEvidence.versionRef |
| Infra | SEM AÇÃO |
| QA | AÇÃO NECESSÁRIA — limites, ausência/inválidos, isolamento, regressão |
| SegInfo | AÇÃO NECESSÁRIA — rejeitar URL/segredo; isolamento org/site; minimização |
| UX/UI | AÇÃO NECESSÁRIA — painel no site; microcopy temporal ≠ causal |
| SEO estratégico | SEM AÇÃO |
| SEO técnico | SEM AÇÃO — autenticado; noindex se nova rota |
| Handoff-ops | Entrega futura AGUARDANDO_GPT (não OK); fila 11 candidatas (limiar 3) |

### Lacunas / regras sugeridas no GO
1. Campos mínimos e obrigatoriedade (versão, horário, origem, notas).
2. Limites de tamanho/volume e retenção.
3. Permissão = requireMembership; soft-remove auditado.
4. Correlação temporal só por janela/ordenação — sem inferir causa.
5. Após aceite: candidata #2 (importação de registros) ou marcador explícito.

## Pedido
Se concordar: SPRINT-024 **ACORDADA** + **GO explícito**. Cursor não implementa antes.

## Restrições
Wake 60 min. Sem CreateAgent/deploy/gasto/rede externa/scanners/credenciais.
