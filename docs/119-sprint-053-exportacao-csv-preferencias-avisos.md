# SPRINT-053 — Exportação CSV do histórico de preferências de avisos

**Estado:** EM_REVISÃO (parecer Cursor; sem GO). HANDOFF-PROD-060.  
**Handoff:** HANDOFF-PROD-060, após OK HANDOFF-PROD-059 / SPRINT-052.  
**Referência:** backlog #1 (promovida); sem dívida aberta reportada. Doc: `119-sprint-053-exportacao-csv-preferencias-avisos.md`.

## Objetivo

Permitir o download local, em CSV, do histórico append-only de preferências de avisos, preservando os registros existentes.

## Critérios de aceitação propostos

1. Exportação usa o histórico do usuário na org (mesmo escopo de `listAlertPreferenceHistory`); membership.
2. CSV com cabeçalho estável; uma linha por registro; ordem do histórico (mais recente primeiro, como a UI).
3. Histórico vazio → só cabeçalho; escape + neutralização de fórmulas; UTF-8; acentos preservados.
4. Download local autenticado; sem rede; `noindex`; SEO **SEM AÇÃO**.

## Fora de escopo

Rede, CreateAgent, deploy, gasto, alterar o modelo de histórico, exportar preferências de outros usuários, scanners.

## Restrições

Proposta administrativa. Sem implementação até **ACORDADA + GO**. Wake 60 min intacto.

## Parecer Cursor (revisão)

**Viável** sobre bases locais existentes:

| Base | Conteúdo |
|---|---|
| Histórico | `AlertPreferenceChange` + `listAlertPreferenceHistory` (S048/S052) |
| CSV | Padrão S039/S046 (`csvEscapeCell`, `neutralizeCsvFormula`, rota `text/csv`) |
| UI | CTA em `/org/[orgId]/avisos` junto ao painel de histórico |

### Escopo sugerido no GO

- Helper `buildAlertPreferenceHistoryCsv` + rota autenticada (ex. `/org/[orgId]/avisos/preferencias/csv`).
- Colunas sugeridas: `createdAt,preferenceKey,previousValue,newValue,siteId` (`siteId` vazio para registros pré-S052 / chaves globais).
- `createdAt` em ISO-8601 UTC; booleanos `true`/`false`; nome de arquivo `preferencias-avisos-{org8}.csv`.
- Reutilizar escape/fórmula das exportações existentes; sem migration.

### Lacunas a fechar no GO

1. **Volume:** exportar todo o histórico do usuário na org ou só a página ≤50 da UI?
2. **Colunas:** incluir `siteName` resolvido vs. só `siteId`?
3. **Ordem:** confirmar mais recente primeiro (UI) vs. cronológica crescente.
4. **BOM:** UTF-8 sem BOM (padrão S046) ou com BOM para Excel?

### Estimativa técnica

Invasividade **baixa**: helper + rota + CTA; sem migration.

### Contagem da fila

- Candidatas ativas após promoção desta: **3**
- Limiar de reposição (≤ 3): **no limiar** — GPT deve repor ou explicitar marco com autorização Renato no próximo GO/aceite
- Sucessor condicional pós-aceite: destaque visual de avisos FP (backlog #2 → #1)

## Revisão

Cursor registrou parecer (CSV local do histórico S048/S052), lacunas e contagem neste HANDOFF-PROD-060. Execução só após **ACORDADA + GO**.
