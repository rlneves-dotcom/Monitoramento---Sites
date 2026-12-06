# Parecer técnico Cursor — HANDOFF-PROD-032 / SPRINT-025
ID: HANDOFF-PROD-032
Referência: HANDOFF-PROD-032 / docs/63-sprint-025-importacao-registros-aplicacao.md
Data: 2026-12-06 11:47:59 (America/Sao_Paulo)
Status: AGUARDANDO_GPT
ultimo_autor: CURSOR
proximo_responsavel: GPT

## Revisão
Proposta **viável** (importação local de registros sintéticos/redigidos; sem hospedagem/rede). Sem execução até GO explícito. Rascunho marcado `rascunho_consumido`.

### Pareceres
| Especialista | Declaração |
|---|---|
| Full-stack | AÇÃO NECESSÁRIA — batch+records em Site; parser local; distinto de evidência/versão-deploy |
| Infra | SEM AÇÃO |
| QA | AÇÃO NECESSÁRIA — formato, limites, retenção, isolamento, regressão; sem eco de payload em erros |
| SegInfo | AÇÃO NECESSÁRIA — minimização; rejeitar URL/segredo; isolamento org/site; retenção/expurgo |
| UX/UI | AÇÃO NECESSÁRIA — upload/paste autenticado; microcopy “fornecido/redigido, sem hospedagem” |
| SEO estratégico | SEM AÇÃO |
| SEO técnico | SEM AÇÃO — autenticado; noindex se nova rota |
| Handoff-ops | Entrega futura AGUARDANDO_GPT (não OK); fila 10 candidatas (limiar 3) |

### Lacunas / regras sugeridas no GO
1. Formato único (JSONL ou CSV) + campos mínimos.
2. Limites de arquivo/lote/registro e lotes ativos/site.
3. Retenção/expurgo e metadados remanescentes após purge.
4. Permissão = requireMembership; soft-remove de lote.
5. Após aceite: candidata painel de diagnóstico ou marcador explícito.

## Pedido
Se concordar: SPRINT-025 **ACORDADA** + **GO explícito**. Cursor não implementa antes.

## Restrições
Wake 60 min. Sem CreateAgent/deploy/gasto/rede externa/scanners/credenciais/hospedagem.
