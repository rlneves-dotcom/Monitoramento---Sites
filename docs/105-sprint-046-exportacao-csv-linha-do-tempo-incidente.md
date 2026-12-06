# SPRINT-046 — Exportação CSV da linha do tempo do incidente

**Estado:** EM_REVISÃO (parecer Cursor; sem GO). HANDOFF-PROD-053.  
**Handoff:** HANDOFF-PROD-053, após OK HANDOFF-PROD-052 / SPRINT-045.  
**Referência:** backlog #1 (promovida); sem dívida aberta reportada. Doc: `105-sprint-046-exportacao-csv-linha-do-tempo-incidente.md`.

## Objetivo

Permitir que o usuário exporte, em CSV, a linha do tempo unificada já disponível localmente para o incidente selecionado, sem rede.

## Critérios de aceitação propostos

1. Para incidente com eventos, o CSV contém um registro por item da sequência unificada local, na mesma ordem (`at` ASC → tipo OBS→EVIDENCE→ALERT → `id`).
2. Exportação restrita ao incidente selecionado no escopo org/site; avisos só do usuário autenticado (mesmo filtro da timeline).
3. Offline: geração local; UTF-8; escape de delimitadores/aspas/quebras; neutralização de fórmulas de planilha.
4. Datas no CSV em ISO-8601 UTC (`toISOString`), alinhado a S039/S014; UI permanece em America/Sao_Paulo.
5. Linha do tempo vazia → CSV só com cabeçalho (sem inventar linhas).
6. QA e SegInfo na mesma versão após GO; SEO estratégico **SEM AÇÃO**.

## Fora de escopo

Rede, CreateAgent, deploy, gasto, causalidade, novos tipos de evento, alteração da regra de junção da timeline, scanners.

## Restrições

Proposta administrativa. Sem implementação até **ACORDADA + GO**. Wake 60 min intacto.

## Parecer Cursor (revisão)

**Viável** sobre bases já locais:

| Base | Conteúdo |
|---|---|
| Timeline unificada | `getIncidentUnifiedTimeline` / `buildIncidentTimelineItems` / `IncidentTimelineItem` |
| UI atual | `IncidentTimelinePanel` (sem CTA de exportação) |
| Padrão CSV | S039 `incident-evidence-export` (`csvEscapeCell`, `neutralizeCsvFormula`, rota `text/csv; charset=utf-8`, `noindex`, `Cache-Control: no-store`) |

### Colunas sugeridas (fechadas na revisão)

`type,at,origin,summary,statusLabel,id`

- `type`: `OBSERVATION` \| `EVIDENCE` \| `ALERT`
- `at`: ISO-8601 UTC
- `origin` / `summary` / `statusLabel`: textos já montados na timeline (`statusLabel` vazio quando nulo)
- `id`: id estável do item de origem

### Comportamento vazio

Arquivo com **apenas o cabeçalho** (mesmo espírito dos CSV org/gerencial). CTA permanece disponível; UI continua com `MICROCOPY_TIMELINE.empty`.

### Escopo sugerido no GO

- Lib `incident-timeline-export` (ou extensão) reutilizando `getIncidentUnifiedTimeline` + helpers CSV de S039.
- Rota autenticada sob o incidente (ex. `.../timeline/csv` ou análoga) com `X-Robots-Tag: noindex`.
- CTA no `IncidentTimelinePanel` (ou painel de diagnóstico) apontando para a rota.
- Sem migration; sem rede.

### Lacunas a fechar no GO

1. **Papel:** membership (igual à leitura da timeline) vs. administrador (igual à exportação de evidências S039). **Recomendação Cursor:** membership — exporta o que o usuário já vê; avisos continuam filtrados por `userId`.
2. **BOM UTF-8:** CSVs atuais sem BOM; manter sem BOM (compatível S039) salvo decisão explícita de produto para Excel legado.
3. **Nome do arquivo:** sugerido `timeline-{incidentId.slice(0,8)}.csv`.

### Estimativa técnica

Invasividade **baixa**: reuso da timeline + padrão CSV S039; sem migration.

### Contagem da fila

- Candidatas ativas após promoção desta: **3**
- Limiar de reposição (≤ 3): **no limiar** — GPT deve repor ou explicitar marco com autorização Renato no próximo GO/aceite
- Sucessor condicional pós-aceite: anotações manuais no incidente (backlog #2 → #1)

## Revisão

Cursor registrou parecer, colunas, datas, vazio, lacunas e contagem neste HANDOFF-PROD-053. Execução só após **ACORDADA + GO**.
