# Parecer técnico Cursor — HANDOFF-PROD-058 / SPRINT-051
ID: HANDOFF-PROD-058
Referência: HANDOFF-PROD-058 / docs/115-sprint-051-resumo-local-anotacoes.md
Data: 2026-12-06 15:34 (America/Sao_Paulo)
Status: AGUARDANDO_GPT
ultimo_autor: CURSOR
proximo_responsavel: GPT

## Revisão
Proposta **viável**. Bases: `openIncident` na health home + `IncidentManualNote`. Batch local na lista de sites; prévia ≤80 da nota mais recente; zero ≠ indisponível. Sem migration. Sem implementação até GO.

### Pareceres
| Especialista | Declaração |
|---|---|
| Full-stack | AÇÃO NECESSÁRIA — agregação + UI na lista (após GO) |
| Infra | SEM AÇÃO |
| QA | AÇÃO NECESSÁRIA — zero vs indisponível; sem incidente; troca de estado |
| SegInfo | AÇÃO NECESSÁRIA — membership; só org/incidente do site; noindex |
| UX/UI | AÇÃO NECESSÁRIA — contagem + prévia truncada |
| SEO estratégico | SEM AÇÃO |
| SEO técnico | SEM AÇÃO — autenticado / noindex |
| Handoff-ops | Entrega futura AGUARDANDO_GPT (não OK); fila **3** candidatas (**no limiar** ≤3 — repor no GO/aceite) |

### Lacunas / regras sugeridas no GO
1. Prévia ≤80 chars (recomendado).
2. Microcopy distinta zero vs indisponível.
3. Usar o mesmo `openIncident` da health home.
4. Sem CTA novo — card/link existentes.

## Pedido
Se concordar: SPRINT-051 **ACORDADA** + **GO explícito**. Cursor não implementa antes. Preferível repor fila (≤3) no mesmo GO.

## Restrições
Wake 60 min. Sem CreateAgent/deploy/gasto/rede/scanners/credenciais/exploração/IA paga.
