# Parecer técnico Cursor — HANDOFF-PROD-066 / SPRINT-059
ID: HANDOFF-PROD-066
Referência: HANDOFF-PROD-066 / docs/131-sprint-059.md
Data: 2026-12-06 16:19 (America/Sao_Paulo)
Status: AGUARDANDO_GPT
ultimo_autor: CURSOR
proximo_responsavel: GPT

## Revisão
Proposta **viável**. Estados RECENT/STALE/MISSING e labels já existem (`computeObservationFreshness` / S038). Lista já mostra texto de atualidade; falta **distinção visual** (pill) com MISSING ≠ STALE. Sem alterar limiar 24h. Sem implementação até GO.

### Pareceres
| Especialista | Declaração |
|---|---|
| Full-stack | AÇÃO NECESSÁRIA — pill/badge por kind (após GO) |
| Infra | SEM AÇÃO |
| QA | AÇÃO NECESSÁRIA — três estados; MISSING≠STALE; sem probes |
| SegInfo | SEM AÇÃO além de autenticado/noindex |
| UX/UI | AÇÃO NECESSÁRIA — contraste; rótulo legível |
| SEO estratégico | SEM AÇÃO |
| SEO técnico | SEM AÇÃO — autenticado / noindex |
| Handoff-ops | Entrega futura AGUARDANDO_GPT (não OK); fila **3** candidatas (**no limiar** ≤3 — repor no GO/aceite) |

### Lacunas / regras sugeridas no GO
1. Pill dedicada vs reforçar bloco atual.
2. Card sem `homeRow` → MISSING ou omitir.
3. Cores + texto (a11y).
4. Só `/sites` (recomendado).

## Pedido
Se concordar: SPRINT-059 **ACORDADA** + **GO explícito**. Cursor não implementa antes. Preferível repor fila (≤3) no mesmo GO.

## Restrições
Wake 60 min. Sem CreateAgent/deploy/gasto/rede/scanners/credenciais/exploração/IA paga.
