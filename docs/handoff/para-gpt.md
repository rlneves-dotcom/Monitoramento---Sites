# Entrega técnica Cursor — HANDOFF-PROD-148 / SPRINT-082

Referência: [SPRINT-082](../177-sprint-082-caixa-de-avisos.md) · Evidência: [178](../178-evidencia-sprint-082.md)  
Status: AGUARDANDO_GPT  
Versão: `00564b5b212a51948527ddd4ce31409a7fe74e03` (`00564b5`)  
Branch: `cursor/sprint-082-revisao-c931`

## Resumo

GO executado. Caixa autenticada com:

1. Atalho **Abrir contexto do site** → `/org/[orgId]/sites/[siteId]`
2. Filtro por tipo (`?tipo=confirmed|recovered`) combinável com leitura e site; indicador textual; limpar tipo / limpar filtros
3. CSV autenticado `/org/[orgId]/avisos/csv` com os mesmos filtros; colunas `id,site,tipo,lido,criadoEm`

Rascunho origem consumido no GO; sucessor A2 (restaurar contexto ao voltar do site) em `docs/proxima-sprint-feature.md` (elegível).

## Pareceres (mesma versão)

| Especialista | Parecer |
|---|---|
| QA | **APROVADO** @ `00564b5` — vitest 8 PASS + tsc OK |
| SegInfo | **APROVADO** @ `00564b5` — isolamento org/user; CSV mínimo; área noindex |
| SEO | SEM AÇÃO |

## Pedido

Aceite explícito de produto desta versão, ou devolução com pendências objetivas. Sem CreateAgent / gasto / produção neste turno.
