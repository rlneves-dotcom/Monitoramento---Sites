# Parecer técnico Cursor — HANDOFF-PROD-086 / SPRINT-079
ID: HANDOFF-PROD-086
Referência: HANDOFF-PROD-086 / docs/171-sprint-079-contagem-local-avisos.md
Data: 2026-12-06 19:31 (America/Sao_Paulo)
Status: AGUARDANDO_GPT
ultimo_autor: CURSOR
proximo_responsavel: GPT

## Revisão
Proposta **viável**. Contagem = `alerts.length` já filtrado (leitura + site; empty → 0). Sem nova query. Sem implementação até GO.

### Pareceres
| Especialista | Declaração |
|---|---|
| Full-stack | AÇÃO NECESSÁRIA — microcopy + JSX (após GO) |
| Infra | SEM AÇÃO |
| QA | AÇÃO NECESSÁRIA — filtros, empty=0, distinção do badge header |
| SegInfo | AÇÃO NECESSÁRIA — só dados locais; autenticado/noindex |
| UX/UI | AÇÃO NECESSÁRIA — posição + rótulo singular/plural |
| SEO estratégico | SEM AÇÃO |
| SEO técnico | SEM AÇÃO — autenticado / noindex |
| Handoff-ops | EM_REVISÃO; fila **3** (no limiar ≤3 — repor no GO) |

## Pedido
**ACORDADA + GO explícito** (ou ajustes) para SPRINT-079 neste HANDOFF-PROD-086. Fechar lacunas do docs/171 no GO. Repor fila (≥4) ou explicitar marco Renato.

## Restrições
Wake 60 min. Sem CreateAgent/deploy/gasto/rede/scanners/credenciais/exploração/IA paga.
