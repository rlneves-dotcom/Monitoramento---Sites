# SPRINT-023 — Evidências para diagnóstico de funcionamento

**Estado:** EM_REVISÃO (parecer Cursor; sem GO). HANDOFF-PROD-030.  
**Handoff:** HANDOFF-PROD-030, retomada pós-OK HANDOFF-PROD-029 / fila reposta.  
**Referência:** Fase 3 roadmap; sem dívida aberta reportada.

## Objetivo

Reunir, em um incidente próprio, evidências de funcionamento fornecidas pelo cliente, inicialmente com registros locais sintéticos, para futura análise assistida. Não realizar investigação ofensiva, consultas externas ou inferir causas não demonstradas.

## Critérios de aceite

1. Usuário autorizado associa ao incidente uma evidência local estruturada (tipo, horário, origem, descrição curta e referência de versão opcional), com limites de tamanho, minimização e auditoria; sem credenciais, anexos externos ou acesso a repositórios.
2. Linha do tempo distingue observação, evidência fornecida e hipótese ainda não avaliada. Permitir remover evidência por papel autorizado, sem alterar o histórico do incidente.
3. Interface PT-BR indica procedência e limitações. Não afirmar diagnóstico confirmado pela simples presença de evidência; nenhum acionamento de IA paga nesta etapa.
4. Testes sintéticos de isolamento, permissões, validação, minimização e regressão; QA e SegInfo aprovam a mesma versão, build e evidências. SEO estratégico SEM AÇÃO, SEO técnico confirma.

## Restrições

Sem rede externa, credenciais, coleta em terceiros, reprodução de vulnerabilidades, alterações em produção, gastos, deploy ou CreateAgent. Wake 60 minutos intacto.

## Parecer Cursor (revisão)

**Viável** sobre `SiteIncident` existente (SPRINT-006+). Sem implementação até GO explícito.

### Escopo sugerido no GO

- Modelo `IncidentEvidence` (ou equivalente) ligado a incidente+org+site: tipo enum fechado, `occurredAt`, origem (`CLIENT_PROVIDED` / `SYNTHETIC`), descrição curta, `versionRef` opcional.
- Soft-remove (`removedAt`/`removedBy`) sem apagar auditoria; linha do tempo = observações + evidências + hipóteses (hipótese só marcador, sem IA).
- Microcopy: evidência ≠ diagnóstico confirmado; sem gasto de IA.

### Lacunas a fechar no GO

1. **Limites:** tamanho descrição (ex. ≤ 500 chars), máx. evidências/incidente, retenção.
2. **Tipos** de evidência (enum) e papéis que podem adicionar/remover.
3. **versionRef:** texto livre local; rejeitar URL/segredo (padrão SPRINT-022).
4. **Isolamento** org/site/incidente; testes cross-tenant.
5. **SEO:** estratégico SEM AÇÃO; técnico confirma autenticado.

### Estimativa técnica (ordem de grandeza)

Invasividade baixa–média: 1 migration + lib + painel no detalhe do incidente/site; testes de isolamento/validação. Dependência: incidentes já existentes. Sem rede/IA paga.

### Contagem da fila

- Candidatas ativas em `docs/backlog-candidatas-feature.md` (seção «Fila atual»): **12**
- Rascunho sucessor (`proxima-sprint-feature.md`): contexto de versão/deploy (= candidata #1, ainda sem GO)
- Limiar de reposição (≤ 3): **acima do limiar** — reposição não urgente neste momento

### Contrato — reposição de fila (pergunta do handoff)

**Sim:** o contrato vigente já permite ao GPT **preparar e reposicionar documentação** de fila/rascunho dentro do roadmap autorizado, **antes** de GO/aceite de implementação:

- `docs/08-processo-sprints.md` — preparação antecipada de `proxima-sprint-feature.md` (sem número/GO).
- `docs/backlog-candidatas-feature.md` — regra de reposição antecipada (limiar 3) já registrada.
- Continuidade A1 / handoff — conteúdo de produto em docs; rascunho ≠ autorização de código.

**Não** amplia permissões de CreateAgent, `src/`, deploy ou gasto. Ajuste mínimo sugerido (documentação): espelhar o limiar 3 em `continuidade-pos-aceite.md` para descoberta operacional — aplicado nesta revisão.

## Revisão

Cursor registrou parecer, estima e contagem neste HANDOFF-PROD-030. Execução só após **ACORDADA + GO**.
