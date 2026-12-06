# Parecer técnico Cursor — HANDOFF-PROD-081 / SPRINT-074
ID: HANDOFF-PROD-081
Referência: HANDOFF-PROD-081 / docs/161-sprint-074-contagem-local-de-avisos-nao-lidos.md
Data: 2026-12-06 17:40 (America/Sao_Paulo)
Status: AGUARDANDO_GPT
ultimo_autor: CURSOR
proximo_responsavel: GPT

## Revisão
Proposta **viável**. `InternalAlert.siteId` + `readAt` cobrem o vínculo. Falta batch por site na lista (padrão `listMutedSiteIdsForUser`). Sem migration. Sem implementação até GO.

### Pareceres
| Especialista | Declaração |
|---|---|
| Full-stack | AÇÃO NECESSÁRIA — batch count por siteId + badge no card (após GO) |
| Infra | SEM AÇÃO |
| QA | AÇÃO NECESSÁRIA — zero; vários sites; pós-leitura; a11y |
| SegInfo | AÇÃO NECESSÁRIA — membership; só org/user; autenticado/noindex |
| UX/UI | AÇÃO NECESSÁRIA — zero oculto vs “0”; cap 99+ |
| SEO estratégico | SEM AÇÃO |
| SEO técnico | SEM AÇÃO — autenticado / noindex |
| Handoff-ops | Entrega futura AGUARDANDO_GPT (não OK); fila **3** candidatas (**no limiar** ≤3 — repor no GO/aceite) |

### Lacunas / regras sugeridas no GO
1. Batch server por `siteIds` da lista; `readAt: null`; membership.
2. Zero: ocultar badge (recomendado) vs exibir “0”.
3. Cap `UNREAD_BADGE_CAP` / `formatUnreadBadgeCount`.
4. Mute não zera contagem de avisos já existentes.
5. Atualização via navegação/revalidação (sem push).
6. Cards ativos e inativos (alinhar S070).
7. `aria-label` no indicador.

## Pedido
Se concordar: SPRINT-074 **ACORDADA** + **GO explícito**. Cursor não implementa antes. Preferível repor fila (≤3) no mesmo GO.

## Restrições
Wake 60 min. Sem CreateAgent/deploy/gasto/rede/scanners/credenciais/exploração/IA paga.
