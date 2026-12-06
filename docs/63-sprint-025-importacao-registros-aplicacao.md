# SPRINT-025 — Importação de registros de aplicação

**Estado:** EM_REVISÃO (parecer Cursor; sem GO). HANDOFF-PROD-032.  
**Handoff:** HANDOFF-PROD-032, após OK HANDOFF-PROD-031 / SPRINT-024.  
**Referência:** Fase 3 roadmap; sem dívida aberta reportada.

## Objetivo

Importar registros de aplicação sintéticos ou previamente redigidos fornecidos pelo cliente, em formato limitado e com vínculo explícito ao site e à organização. Restringir a entrada aos dados mínimos necessários, com retenção definida e isolamento por site e organização. Sem conexão a ambientes de hospedagem.

## Critérios propostos para revisão

1. Definir formato aceito, campos mínimos e limites por arquivo/lote/registro; rejeitar fora do formato/limites sem ecoar conteúdo bruto em erros.
2. Definir prazo de retenção e regra de expurgo; verificar com dados sintéticos/redigidos.
3. Isolamento no recebimento, armazenamento e consulta (cross-site e cross-org).
4. Evidência mínima: importação válida, rejeições, isolamento, retenção, regressão; versão identificada; sem conteúdo bruto na evidência.
5. QA e SegInfo na mesma versão; SEO estratégico **SEM AÇÃO**; SEO técnico confirma.

## Restrições

Sem exploração, scanners, novos destinos, rede externa, deploy, gasto, CreateAgent ou ampliação de permissões. Wake 60 minutos intacto. Implementação só após **ACORDADA + GO**.

## Parecer Cursor (revisão)

**Viável** sobre `Site` + membership existentes. Distinto de `IncidentEvidence` (SPRINT-023) e de `SiteVersionDeployContext` (SPRINT-024): aqui o artefato é um **lote importado** de registros de aplicação fornecidos localmente. Sem implementação até GO explícito.

### Escopo sugerido no GO

- Modelo `AppLogImportBatch` + `AppLogImportRecord` (ou equivalente) ligados a `organizationId` + `siteId`.
- Formato inicial sugerido: **JSONL** (1 objeto/linha) ou CSV estrito; upload apenas via UI autenticada (arquivo local / paste limitado) — sem fetch remoto.
- Campos mínimos sugeridos por registro: `occurredAt` (ISO com fuso ou UTC), `level` (enum fechado), `message` (texto curto redigido), `source` opcional (`SYNTHETIC` / `CLIENT_REDACTED`).
- Soft-remove do lote; rejeição de URL/segredo nos textos; erros só com códigos (`FORMAT_INVALID`, `LIMIT_EXCEEDED`) sem ecoar payload.
- Job/rotina local de purge por retenção (ex. 30–90 dias a fechar no GO).

### Lacunas a fechar no GO

1. **Formato único** na 1ª entrega (JSONL vs CSV) e schema de campos obrigatórios/opcionais.
2. **Limites:** tamanho arquivo (ex. ≤ 256 KiB), linhas/lote (ex. ≤ 500), chars/`message` (ex. ≤ 500), lotes ativos/site.
3. **Retenção/expurgo:** dias desde `importedAt` ou `occurredAt`; o que resta após purge (só metadados de auditoria?).
4. **Permissão:** `requireMembership`; quem pode importar/remover.
5. **UI:** painel no site autenticado; microcopy de que registros são fornecidos/redigidos, sem conexão a hospedagem.
6. **SEO:** estratégico SEM AÇÃO; técnico confirma autenticado / noindex se nova rota.

### Estimativa técnica (ordem de grandeza)

Invasividade média: 1–2 migrations + parser + lib + painel no site; testes de formato/limites/isolamento/retenção/regressão. Dependência: `Site` + membership. Sem rede/IA paga.

### Contagem da fila

- Candidatas ativas em `docs/backlog-candidatas-feature.md` (após promoção desta): **10**
- Limiar de reposição (≤ 3): **acima do limiar** — reposição não urgente
- Sucessor condicional pós-aceite: painel de diagnóstico (backlog #2 → #1 após promoção)

## Revisão

Cursor registrou parecer, estima e contagem neste HANDOFF-PROD-032. Execução só após **ACORDADA + GO**.
