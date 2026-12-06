# Parecer técnico Cursor — HANDOFF-PROD-068 / SPRINT-061
ID: HANDOFF-PROD-068
Referência: HANDOFF-PROD-068 / docs/135-sprint-061.md
Data: 2026-12-06 16:30 (America/Sao_Paulo)
Status: AGUARDANDO_GPT
ultimo_autor: CURSOR
proximo_responsavel: GPT

## Revisão
Proposta **viável**. `classificationCode` já na lista `/sites`; S060 já conta “Sem classificação”. Falta badge/selo no card (texto + contraste). Sem migration. Sem implementação até GO.

### Pareceres
| Especialista | Declaração |
|---|---|
| Full-stack | AÇÃO NECESSÁRIA — badge no card (após GO) |
| Infra | SEM AÇÃO |
| QA | AÇÃO NECESSÁRIA — com/sem código; a11y; sem probes |
| SegInfo | SEM AÇÃO além de autenticado/noindex |
| UX/UI | AÇÃO NECESSÁRIA — rótulo legível; coexistência S059 |
| SEO estratégico | SEM AÇÃO |
| SEO técnico | SEM AÇÃO — autenticado / noindex |
| Handoff-ops | Entrega futura AGUARDANDO_GPT (não OK); fila **3** candidatas (**no limiar** ≤3 — repor no GO/aceite) |

### Lacunas / regras sugeridas no GO
1. Só `null` vs. também códigos desconhecidos.
2. Só `/sites`.
3. Badge dedicado vs. reforçar “—” da pill.
4. Coexistência com MISSING / empty hint.

## Pedido
Se concordar: SPRINT-061 **ACORDADA** + **GO explícito**. Cursor não implementa antes. Preferível repor fila (≤3) no mesmo GO.

## Restrições
Wake 60 min. Sem CreateAgent/deploy/gasto/rede/scanners/credenciais/exploração/IA paga.
