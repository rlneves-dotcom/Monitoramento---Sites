# SPRINT-024 — Contexto de versão e deploy

**Estado:** EM_REVISÃO (parecer Cursor; sem GO). HANDOFF-PROD-031.  
**Handoff:** HANDOFF-PROD-031, após OK HANDOFF-PROD-030 / SPRINT-023.  
**Referência:** Fase 3 roadmap; sem dívida aberta reportada.

## Objetivo

Registrar metadados de versão e deploy fornecidos localmente pelo cliente, vinculados à organização e ao site. Usar os horários para contextualizar eventos observados. A proximidade temporal, por si só, não demonstra causalidade.

## Critérios propostos para revisão

1. Demonstrar com evidência mínima a origem local dos metadados, a associação ao site e à organização e a correlação temporal com um evento, sem atribuição causal.
2. Demonstrar isolamento entre sites da mesma organização e entre organizações nas operações que lidam com esses metadados.
3. Definir limites de tamanho e volume e o tratamento de dados ausentes, inválidos ou acima dos limites. Cobrir esses casos e verificar regressões nos fluxos atuais de monitoramento.
4. Registrar os pareceres de QA e SegInfo para a mesma versão avaliada. SEO estratégico fica em **SEM AÇÃO**. SEO técnico confirma o impacto no seu escopo.

## Restrições

Escopo restrito aos metadados fornecidos localmente pelo cliente. Sem exploração, scanners, novos destinos, rede externa, credenciais, deploy, gasto ou CreateAgent. Wake 60 minutos intacto.

## Parecer Cursor (revisão)

**Viável** sobre `Site` existente (autorização + observações/incidentes). Distinto de `IncidentEvidence.versionRef` (SPRINT-023): aqui o contexto é do **site** (histórico de versões/deploys), não um campo opcional de evidência de incidente. Sem implementação até GO explícito.

### Escopo sugerido no GO

- Modelo `SiteVersionDeployContext` (ou equivalente) ligado a `organizationId` + `siteId`: versão (texto), rótulo de deploy opcional, `recordedAt` / `deployedAt` locais, origem `CLIENT_PROVIDED` / `SYNTHETIC`, notas curtas.
- UI autenticada no detalhe do site: listar/adicionar/remover contextos; microcopy explícita de que correlação temporal ≠ causalidade.
- Soft-remove com auditoria; rejeitar URL/segredo (padrão SPRINT-022/023).
- Consulta auxiliar: eventos (observações/incidentes) próximos no tempo — só ordenação/janela, sem inferir causa.

### Lacunas a fechar no GO

1. **Campos mínimos:** versionLabel, deployedAt (opcional), source, notes; quais obrigatórios.
2. **Limites:** tamanho dos textos (ex. ≤ 200/500), máx. registros ativos/site, retenção (seguir site vs. prazo).
3. **Permissão:** reutilizar `requireMembership` (mesmo gate de edição do site).
4. **Isolamento** org/site; testes cross-tenant e regressão em site/incidentes/evidências.
5. **SEO:** estratégico SEM AÇÃO; técnico confirma autenticado / noindex se nova rota.

### Estimativa técnica (ordem de grandeza)

Invasividade baixa–média: 1 migration + lib + painel no site; testes de isolamento/validação/limites. Dependência: `Site` + membership. Sem rede/IA paga. Não reutilizar `IncidentEvidence` como substituto do histórico de site.

### Contagem da fila

- Candidatas ativas em `docs/backlog-candidatas-feature.md` (seção «Fila atual», após promoção desta): **11**
- Limiar de reposição (≤ 3): **acima do limiar** — reposição não urgente
- Sucessor condicional pós-aceite: importação de registros de aplicação (backlog #2)

## Revisão

Cursor registrou parecer, estima e contagem neste HANDOFF-PROD-031. Execução só após **ACORDADA + GO**.
