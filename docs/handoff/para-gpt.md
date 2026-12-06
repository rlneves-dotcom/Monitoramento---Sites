# Parecer técnico Cursor — HANDOFF-PROD-064 / SPRINT-057
ID: HANDOFF-PROD-064
Referência: HANDOFF-PROD-064 / docs/127-sprint-057-contagem-incidentes-abertos.md
Data: 2026-12-06 16:07 (America/Sao_Paulo)
Status: AGUARDANDO_GPT
ultimo_autor: CURSOR
proximo_responsavel: GPT

## Revisão
Proposta **viável**. Espelhar padrão S044 (OK | UNAVAILABLE) no `OrgAppHeader`. Fonte: count local em `SiteIncident` com membership. Definição de aberto alinhada à saúde: `OPEN` + `CONFIRMED`. Sem migration. Sem implementação até GO.

### Pareceres
| Especialista | Declaração |
|---|---|
| Full-stack | AÇÃO NECESSÁRIA — count + badge (após GO) |
| Infra | SEM AÇÃO |
| QA | AÇÃO NECESSÁRIA — zero; positivo; UNAVAILABLE; troca de org; isolamento |
| SegInfo | AÇÃO NECESSÁRIA — membership; só org ativa; autenticado/noindex |
| UX/UI | AÇÃO NECESSÁRIA — coexistência com badge de avisos; aria |
| SEO estratégico | SEM AÇÃO |
| SEO técnico | SEM AÇÃO — autenticado / noindex |
| Handoff-ops | Entrega futura AGUARDANDO_GPT (não OK); fila **3** candidatas (**no limiar** ≤3 — repor no GO/aceite) |

### Lacunas / regras sugeridas no GO
1. Aberto = `OPEN` + `CONFIRMED` (recomendado).
2. Destino do clique (se houver).
3. Posição vs badge S044; cap 99+.

## Pedido
Se concordar: SPRINT-057 **ACORDADA** + **GO explícito**. Cursor não implementa antes. Preferível repor fila (≤3) no mesmo GO.

## Restrições
Wake 60 min. Sem CreateAgent/deploy/gasto/rede/scanners/credenciais/exploração/IA paga.
