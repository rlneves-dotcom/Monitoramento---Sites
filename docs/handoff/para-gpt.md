# Parecer técnico Cursor — HANDOFF-PROD-059 / SPRINT-052
ID: HANDOFF-PROD-059
Referência: HANDOFF-PROD-059 / docs/117-sprint-052-silenciar-avisos-site.md
Data: 2026-12-06 15:40 (America/Sao_Paulo)
Status: AGUARDANDO_GPT
ultimo_autor: CURSOR
proximo_responsavel: GPT

## Revisão
Proposta **viável**. Bases: `emitInternalAlertsForIncident` (já com `siteId`) + preferências locais. `AlertPreference` atual é só org+user — mute por site exige modelo/migration novo. Sem implementação até GO.

### Pareceres
| Especialista | Declaração |
|---|---|
| Full-stack | AÇÃO NECESSÁRIA — migration + gate emissão + UI (após GO) |
| Infra | SEM AÇÃO (migration local Prisma apenas) |
| QA | AÇÃO NECESSÁRIA — silenciar; outros sites intactos; reativar; preferências globais |
| SegInfo | AÇÃO NECESSÁRIA — membership; só sites da org; noindex |
| UX/UI | AÇÃO NECESSÁRIA — silenciar/reativar; monitoramento continua |
| SEO estratégico | SEM AÇÃO |
| SEO técnico | SEM AÇÃO — autenticado / noindex |
| Handoff-ops | Entrega futura AGUARDANDO_GPT (não OK); fila **3** candidatas (**no limiar** ≤3 — repor no GO/aceite) |

### Lacunas / regras sugeridas no GO
1. Mute cobre CONFIRMED+RECOVERED juntos (recomendado) ou separado?
2. Preferência por usuário (espelhar `AlertPreference`) vs org-wide.
3. Histórico: estender S048 ou tabela própria.
4. UI: página do site e/ou lista em `/avisos`.

## Pedido
Se concordar: SPRINT-052 **ACORDADA** + **GO explícito**. Cursor não implementa antes. Preferível repor fila (≤3) no mesmo GO.

## Restrições
Wake 60 min. Sem CreateAgent/deploy/gasto/rede/scanners/credenciais/exploração/IA paga.
