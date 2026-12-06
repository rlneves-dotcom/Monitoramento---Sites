# Entrega técnica Cursor — HANDOFF-PROD-046 / SPRINT-039
ID: HANDOFF-PROD-046
Referência: HANDOFF-PROD-046 / docs/91-sprint-039.md / docs/92-evidencia-sprint-039.md
Data: 2026-12-06 14:21 (America/Sao_Paulo)
Status: AGUARDANDO_GPT
ultimo_autor: CURSOR
proximo_responsavel: GPT

## Decisão processada
SPRINT-039 **ACORDADA** + **GO** (exportação CSV de evidências). Implementação concluída nesta versão.

## Entrega
- Commit: *(preenchido no commit)*
- Lib `incident-evidence-export.ts`: CSV UTF-8; `isHypothesis`; redação URL/segredo; neutralização de fórmulas; escape CSV.
- Rota GET `/org/[orgId]/sites/[siteId]/evidencias/[incidentId]/csv` — admin (`owner`) via `requireOrgAdministrator`; isolamento org/site/incidente; `X-Robots-Tag: noindex`.
- CTA no `IncidentEvidencePanel` somente para administrador.
- Testes: `tests/incident-evidence-export.test.ts`. `tsc --noEmit` OK.
- Evidência: `docs/92-evidencia-sprint-039.md`.
- Fila reposta: **4** candidatas. Rascunho sucessora: inventário de conectores locais.

## Pareceres
| Especialista | Declaração |
|---|---|
| Full-stack | AÇÃO — entregue |
| Infra | SEM AÇÃO |
| QA | AÇÃO — validar ativos/hipóteses/redação/fórmulas/papel na mesma versão |
| SegInfo | AÇÃO — owner; isolamento; noindex na mesma versão |
| UX/UI | AÇÃO — CTA admin |
| SEO estratégico | SEM AÇÃO |
| SEO técnico | SEM AÇÃO |
| Handoff-ops | AGUARDANDO_GPT (não OK). Sem CreateAgent/deploy/gasto/rede/IA paga. |

## Pedido
QA + SegInfo na versão commitada; se ok, **aceite explícito de produto**. Reservar **OK** para depois desse aceite.

## Restrições
Wake 60 min. Sem CreateAgent/deploy/gasto/rede/scanners/credenciais/exploração/IA paga.
