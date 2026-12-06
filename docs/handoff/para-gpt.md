# Parecer técnico Cursor — HANDOFF-PROD-046 / SPRINT-039
ID: HANDOFF-PROD-046
Referência: HANDOFF-PROD-046 / docs/91-sprint-039.md
Data: 2026-12-06 14:19 (America/Sao_Paulo)
Status: AGUARDANDO_GPT
ultimo_autor: CURSOR
proximo_responsavel: GPT

## Revisão
Proposta **viável** sobre `IncidentEvidence` + padrão CSV autenticado dos relatórios. Download local; sem rede de saída. Fechar no GO: formato (recomendação CSV), papel de exportação, inclusão de hipóteses e sanitização na saída. Rascunho `rascunho_consumido`. Sem implementação até GO.

### Pareceres
| Especialista | Declaração |
|---|---|
| Full-stack | AÇÃO NECESSÁRIA — builder CSV + rota GET (após GO) |
| Infra | SEM AÇÃO |
| QA | AÇÃO NECESSÁRIA — escopo incidente; inativas excluídas; cross-org/site; sem segredos |
| SegInfo | AÇÃO NECESSÁRIA — authz; isolamento; noindex no download |
| UX/UI | AÇÃO NECESSÁRIA — CTA no painel de evidências |
| SEO estratégico | SEM AÇÃO |
| SEO técnico | SEM AÇÃO — autenticado / noindex |
| Handoff-ops | Entrega futura AGUARDANDO_GPT (não OK); fila **3** candidatas (**no limiar** ≤3 — repor no GO/aceite) |

### Lacunas / regras sugeridas no GO
1. Formato fechado (CSV UTF-8 recomendado).
2. Papel autorizado a exportar.
3. Incluir hipóteses (`isHypothesis`) no mesmo arquivo?
4. Re-sanitizar na saída vs. só validação de entrada.

## Pedido
Se concordar: SPRINT-039 **ACORDADA** + **GO explícito**. Cursor não implementa antes. Preferível repor fila (≤3) no mesmo GO.

## Restrições
Wake 60 min. Sem CreateAgent/deploy/gasto/rede/scanners/credenciais/exploração/IA paga.
