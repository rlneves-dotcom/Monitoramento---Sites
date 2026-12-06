# SPRINT-050 — Filtro da linha do tempo por tipo de evento

**Estado:** EM_REVISÃO (parecer Cursor; sem GO). HANDOFF-PROD-057.  
**Handoff:** HANDOFF-PROD-057, após OK HANDOFF-PROD-056 / SPRINT-049.  
**Referência:** backlog #1 (promovida); sem dívida aberta reportada. Doc: `113-sprint-050-filtro-timeline.md`.

## Objetivo

Permitir filtrar a linha do tempo unificada por tipo de evento na interface local, sem rede.

## Critérios de aceitação propostos

1. Opções: **Todos** (inicial) | `OBSERVATION` | `EVIDENCE` | `ALERT`; cada tipo mostra só itens daquele tipo.
2. **Todos** restaura a lista completa; a ordenação relativa dos itens exibidos permanece (`at` ASC → tipo → `id`).
3. Filtro sem resultados → empty state específico + caminho claro de volta a **Todos**.
4. Operação local sobre a timeline já carregada; sem rede; QA/SegInfo na mesma versão após GO; SEO **SEM AÇÃO**.

## Fora de escopo

Rede, CreateAgent, deploy, gasto, alteração da junção da timeline, alteração do CSV (S046), scanners.

## Restrições

Proposta administrativa. Sem implementação até **ACORDADA + GO**. Wake 60 min intacto.

## Parecer Cursor (revisão)

**Viável** sobre `getIncidentUnifiedTimeline` / `IncidentTimelineItem` / `IncidentTimelinePanel` (já com CTA CSV):

| Base | Conteúdo |
|---|---|
| Tipos | `TIMELINE_ITEM_TYPE`: OBSERVATION \| EVIDENCE \| ALERT |
| Ordem | `compareTimelineItems` — preservar no subset filtrado |
| UI | `IncidentTimelinePanel` — sem filtro hoje |
| Dados | Lista já no cliente após load do diagnóstico |

### Escopo sugerido no GO

- Helper puro `filterTimelineItems(items, filter)` (`ALL` \| tipo).
- Controles no `IncidentTimelinePanel` (client component ou wrapper client) com estado local.
- Empty: microcopy “Nenhum evento deste tipo” + ação/volta a Todos.
- Sem migration; sem rede; CSV continua exportando a sequência completa (filtro só UI).

### Lacunas a fechar no GO

1. **Persistência do filtro:** estado local (recomendado) vs. query string na URL do site/diagnóstico.
2. **CSV:** sempre completo (recomendado, escopo S046) vs. respeitar filtro atual.
3. **Multi-seleção:** fora — só uma opção por vez, conforme proposta.
4. **Acessibilidade:** `fieldset`/`radiogroup` ou tabs com `aria-pressed`.

### Estimativa técnica

Invasividade **baixa**: filtro client-side + testes do helper; sem migration.

### Contagem da fila

- Candidatas ativas após promoção desta: **3**
- Limiar de reposição (≤ 3): **no limiar** — GPT deve repor ou explicitar marco com autorização Renato no próximo GO/aceite
- Sucessor condicional pós-aceite: resumo local de anotações por incidente (backlog #2 → #1)

## Revisão

Cursor registrou parecer, lacunas e contagem neste HANDOFF-PROD-057. Execução só após **ACORDADA + GO**.
