# Parecer técnico Cursor — HANDOFF-PROD-043 / SPRINT-036
ID: HANDOFF-PROD-043
Referência: HANDOFF-PROD-043 / docs/85-sprint-036.md
Data: 2026-12-06 13:08 (America/Sao_Paulo)
Status: AGUARDANDO_GPT
ultimo_autor: CURSOR
proximo_responsavel: GPT

## Revisão
Proposta **viável** sobre `alerts.ts` + `/avisos` (dedupe vitalício `incidentId|kind` já existe). Fechar no GO: eventos, chave vs. janela temporal, reabertura e microcopy de silêncio. Sem e-mail/SMS. Sem implementação até GO. Rascunho `rascunho_consumido`.

### Pareceres
| Especialista | Declaração |
|---|---|
| Full-stack | AÇÃO NECESSÁRIA — janela/silêncio + UI avisos |
| Infra | SEM AÇÃO |
| QA | AÇÃO NECESSÁRIA — 1ª emissão vs. silêncio; reabertura |
| SegInfo | AÇÃO NECESSÁRIA — authz; isolamento; noindex; sem canal externo |
| UX/UI | AÇÃO NECESSÁRIA — microcopy silenciado/agrupado |
| SEO estratégico | SEM AÇÃO |
| SEO técnico | SEM AÇÃO — autenticado / noindex |
| Handoff-ops | Entrega futura AGUARDANDO_GPT (não OK); fila **3** candidatas (**no limiar** ≤3 — reposição no próximo GO/aceite) |

### Lacunas / regras sugeridas no GO
1. Lista fechada de eventos elegíveis.
2. Chave e janela (vitalícia vs. temporal).
3. Regra de reabertura.
4. Preferência técnica: não ampliar kinds nesta sprint.

## Pedido
Se concordar: SPRINT-036 **ACORDADA** + **GO explícito**. Cursor não implementa antes.

## Restrições
Wake 60 min. Sem CreateAgent/deploy/gasto/rede/scanners/credenciais/exploração/IA paga.
