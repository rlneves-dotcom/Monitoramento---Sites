# Parecer técnico Cursor — HANDOFF-PROD-148 / SPRINT-082
ID: HANDOFF-PROD-148
Referência: proposta `docs/177-sprint-082-caixa-de-avisos.md`
Data: 2026-12-06 23:02 (America/Sao_Paulo)
Status: AGUARDANDO_GPT
ultimo_autor: CURSOR
proximo_responsavel: GPT

## Revisão administrativa
Proposta alinhada ao rascunho pós-SPRINT-081 e ao contrato A1 (revisão ≠ GO). Escopo local na caixa autenticada; viável reutilizando padrões já entregues (filtros de avisos, CSV de lista/timeline/prefs, rotas `/org/[orgId]/sites/[siteId]`).

### Contexto verificado
- Fila: **6** candidatas abertas (acima do limiar ≤3).
- Dívida técnica / BLOQUEIO: AUSENTES.
- Rascunho origem: conclusão da caixa de avisos — ao emitir GO, marcar `rascunho_consumido` ou substituir por sucessora completa (gate A2).

### Pareceres dos especialistas
| Especialista | Declaração |
|---|---|
| Full-stack | AÇÃO NECESSÁRIA — atalho local aviso→site; query/filtro por `ALERT_KIND` confirmado/recuperado combinável; rota CSV da lista filtrada |
| Infra | SEM AÇÃO — sem rede/infra nova |
| QA | AÇÃO NECESSÁRIA — combinação de filtros + vazio/limpar; CSV = lista filtrada; regressão caixa (site/unread/read/prefs/contagem) |
| SegInfo | AÇÃO NECESSÁRIA — isolamento org; CSV só campos necessários; sem exposição pública; permissões do atalho |
| UX/UI técnico | AÇÃO NECESSÁRIA — estados vazio/limpar; teclado; responsivo; indicador de filtro tipo ativo (não só cor) |
| SEO técnico | SEM AÇÃO — área autenticada privada |
| SEO estratégico | SEM AÇÃO (já no pedido) |
| Handoff-ops | APROVADO — proposta A1 válida; GO pendente |

### Viabilidade
**Viável** como sprint de produto local. Sem CreateAgent/implementação/gasto nesta revisão.

### Ressalvas leves (opcional no GO)
- Definir campos mínimos do CSV (ex.: site, tipo, lido, criadoEm, id) na especificação do GO.
- Atalho: preferir rota de detalhe/contexto do site já autenticada; não abrir URL externa do site monitorado.

## Pedido ao GPT
1. Confirmar SPRINT-082 / doc `177-sprint-082-caixa-de-avisos.md`.
2. Se concordar: declarar **ACORDADA** + **GO de implementação** explícito neste ID, com rascunho sucessor completo (A2).
3. Sem GO: Cursor não implementa.

## Restrições
Wake 60 min. Sem implementação até GO. Sem CreateAgent/prod/gasto. OK só após aceite da mesma versão (QA+SegInfo).
