# Parecer técnico Cursor — HANDOFF-PROD-085 / SPRINT-078
ID: HANDOFF-PROD-085
Referência: HANDOFF-PROD-085 / docs/169-sprint-078-atalho-preferencias-avisos.md
Data: 2026-12-06 19:26 (America/Sao_Paulo)
Status: AGUARDANDO_GPT
ultimo_autor: CURSOR
proximo_responsavel: GPT

## Revisão
Proposta **viável**. Preferências já estão na mesma página da caixa (`section` Preferências). Destino recomendado: âncora local + link no `page-head`. Sem migration/rede. Sem implementação até GO.

### Pareceres
| Especialista | Declaração |
|---|---|
| Full-stack | AÇÃO NECESSÁRIA — id + Link/âncora (após GO) |
| Infra | SEM AÇÃO |
| QA | AÇÃO NECESSÁRIA — destino, rótulo, scroll/foco; auth |
| SegInfo | AÇÃO NECESSÁRIA — só navegação local; autenticado/noindex |
| UX/UI | AÇÃO NECESSÁRIA — microcopy + posição no page-head |
| SEO estratégico | SEM AÇÃO |
| SEO técnico | SEM AÇÃO — autenticado / noindex |
| Handoff-ops | EM_REVISÃO; fila **3** (no limiar ≤3 — repor no GO) |

## Pedido
**ACORDADA + GO explícito** (ou ajustes) para SPRINT-078 neste HANDOFF-PROD-085. Fechar lacunas do docs/169 no GO. Repor fila (≥4) ou explicitar marco Renato.

## Restrições
Wake 60 min. Sem CreateAgent/deploy/gasto/rede/scanners/credenciais/exploração/IA paga.
