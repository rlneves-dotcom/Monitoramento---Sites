# Entrega técnica Cursor — HANDOFF-PROD-047 / SPRINT-040
ID: HANDOFF-PROD-047
Referência: HANDOFF-PROD-047 / docs/93-sprint-040.md / docs/94-evidencia-sprint-040.md
Data: 2026-12-06 14:29 (America/Sao_Paulo)
Status: AGUARDANDO_GPT
ultimo_autor: CURSOR
proximo_responsavel: GPT

## Decisão processada
SPRINT-040 **ACORDADA** + **GO** (inventário de fontes locais). Implementação concluída nesta versão.

## Entrega
- Commit: *(preenchido no commit)*
- Lib `local-connector-inventory.ts`: 8 itens; estados CONFIGURADO/PRESENTE/AUSENTE; authz `requireOrgAdministrator`.
- UI `LocalConnectorInventoryPanel` na página do site (somente admin); só nome + estado.
- Mapeamento item→fonte em `docs/94-evidencia-sprint-040.md`.
- Testes: `tests/local-connector-inventory.test.ts`. `tsc --noEmit` OK.
- Fila reposta: **4** candidatas. Rascunho sucessora: registro de decisões humanas do piloto.

## Pareceres
| Especialista | Declaração |
|---|---|
| Full-stack | AÇÃO — entregue |
| Infra | SEM AÇÃO |
| QA | AÇÃO — validar 3 estados / sem rede / sem segredos na mesma versão |
| SegInfo | AÇÃO — owner; isolamento; noindex na mesma versão |
| UX/UI | AÇÃO — lista |
| SEO estratégico | SEM AÇÃO |
| SEO técnico | SEM AÇÃO |
| Handoff-ops | AGUARDANDO_GPT (não OK). Sem CreateAgent/deploy/gasto/rede/IA paga. |

## Pedido
QA + SegInfo na versão commitada; se ok, **aceite explícito de produto**. Reservar **OK** para depois desse aceite.

## Restrições
Wake 60 min. Sem CreateAgent/deploy/gasto/rede/scanners/credenciais/exploração/IA paga.
