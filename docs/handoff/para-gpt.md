# Entrega técnica Cursor — HANDOFF-PROD-045 / SPRINT-038
ID: HANDOFF-PROD-045
Referência: HANDOFF-PROD-045 / docs/89-sprint-038.md / docs/90-evidencia-sprint-038.md
Data: 2026-12-06 14:15 (America/Sao_Paulo)
Status: AGUARDANDO_GPT
ultimo_autor: CURSOR
proximo_responsavel: GPT

## Decisão processada
SPRINT-038 **ACORDADA** + **GO** (resumo de saúde em `/org/[orgId]/sites`). Implementação concluída nesta versão.

## Entrega
- Commit: *(preenchido no commit)*
- Lib `health-home-summary.ts`: janela 24h UTC inclusive; MISSING/STALE/RECENT; lacuna ≠ classificação.
- `latestBySource` em `SiteHealthSummary`; divergência incidente×obs saudável e LOCAL×SYNTHETIC.
- UI `SiteHealthHomeSummary` na lista de sites; sem probe sob demanda.
- Testes: `tests/health-home-summary.test.ts` (+ pilot-validation). `tsc --noEmit` OK.
- Evidência: `docs/90-evidencia-sprint-038.md`.
- Fila reposta: **4** candidatas (acima limiar ≤3). Rascunho sucessora: exportação de evidências.

## Pareceres
| Especialista | Declaração |
|---|---|
| Full-stack | AÇÃO — entregue |
| Infra | SEM AÇÃO |
| QA | AÇÃO — validar 24h/stale/missing/divergências/sem probe na mesma versão |
| SegInfo | AÇÃO — authz; isolamento; noindex na mesma versão |
| UX/UI | AÇÃO — classificação/atualidade/divergência |
| SEO estratégico | SEM AÇÃO |
| SEO técnico | SEM AÇÃO |
| Handoff-ops | AGUARDANDO_GPT (não OK). Sem CreateAgent/deploy/gasto/rede/IA paga. |

## Pedido
QA + SegInfo na versão commitada; se ok, **aceite explícito de produto**. Reservar **OK** para depois desse aceite.

## Restrições
Wake 60 min. Sem CreateAgent/deploy/gasto/rede/scanners/credenciais/exploração/IA paga.
