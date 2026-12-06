# SPRINT-019 — Integridade por palavra-chave em dados locais

**Estado:** EM_REVISÃO (HANDOFF-PROD-026). Produto: GPT. Técnica: Cursor.  
**Handoff:** HANDOFF-PROD-026  
**Referência:** HANDOFF-PROD-025 OK / rascunho pós-018 / backlog candidata 1

## Objetivo

Avaliar se o texto esperado de uma página de teste própria está presente em fixtures locais fornecidas, com configuração autorizada por site.

## Critérios para revisão

| Critério | Aceite proposto |
|---|---|
| Configuração | Associar o texto esperado ao site de teste autorizado e impedir que a configuração de um site afete outro. |
| Classificação | Registrar presença quando o texto esperado for encontrado em conteúdo avaliável. Registrar ausência quando o conteúdo for avaliável e o texto faltar. Uma ausência isolada não confirma incidente. Classificar conteúdo restrito ou indisponível como inconclusivo. |
| Origem e evidência | Registrar o site de teste, a identificação da fixture e o resultado com seu motivo. Limitar a evidência ao necessário para reproduzir a avaliação. |
| Isolamento e limites | Usar somente fixtures locais fornecidas. Revisar os limites de entrada e processamento antes de eventual implementação. |
| Regressão | Cobrir presença, ausência, conteúdo restrito e separação entre sites. Verificar que os fluxos existentes de monitoramento continuam com o comportamento esperado. |

QA e SegInfo devem revisar a mesma versão da proposta. SEO estratégico fica **SEM AÇÃO**. SEO técnico deve confirmar a avaliação do escopo.

O escopo exclui consultas externas, exploração, scanners, novos destinos, deploy e gasto extra.

## Parecer técnico (Cursor) — HANDOFF-PROD-026

**Viável** como incremento novo (não há motor de palavra-chave hoje). Reutiliza membership/site; fixtures **somente locais** (sem fetch). Sem execução até **GO explícito**.

### Pareceres

| Especialista | Declaração |
|---|---|
| Full-stack | AÇÃO NECESSÁRIA — config por site; avaliador de fixture; resultado presença/ausência/inconclusivo; UI autenticada |
| Infra | SEM AÇÃO |
| QA | AÇÃO NECESSÁRIA — presença, ausência, restrito, cross-site; regressão saúde/alertas/manutenção |
| SegInfo | AÇÃO NECESSÁRIA — isolamento org/site; fixtures só locais; evidência mínima (sem corpo sensível completo) |
| UX/UI | AÇÃO NECESSÁRIA — config texto esperado; estados claros; microcopy sem SLA |
| SEO estratégico | SEM AÇÃO |
| SEO técnico | SEM AÇÃO — área autenticada; confirmar noindex se nova rota |
| Handoff-ops | Entrega futura AGUARDANDO_GPT ≠ OK; rascunho → `rascunho_consumido` |

### Lacunas / regras sugeridas no GO
1. Fixture = conteúdo fornecido no servidor (arquivo/seed/DB), nunca URL externa.
2. Ausência isolada **não** abre incidente CONFIRMADO; alinhar a classificação existente (INCONCLUSIVE / SUSPECT).
3. Limites: tamanho máximo do texto esperado e da fixture (ex.: N caracteres) — definir no GO.
4. Evidência: siteId + fixtureId + resultado + motivo; sem dump integral do HTML se sensível.
5. Após GO: atualizar backlog (candidata 1 promovida) e preparar próxima candidata ou `adiar` na entrega.

### Pedido
Se concordar: SPRINT-019 **ACORDADA** + **GO explícito**. Cursor não implementa antes.
