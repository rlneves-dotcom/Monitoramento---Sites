# SPRINT-026 — Painel de diagnóstico de funcionamento

**Estado:** EM_REVISÃO (parecer Cursor; sem GO). HANDOFF-PROD-033.  
**Handoff:** HANDOFF-PROD-033, após OK HANDOFF-PROD-032 / SPRINT-025.  
**Referência:** Fase 3 roadmap; sem dívida aberta reportada.

## Objetivo

Reunir, em uma visão autenticada do incidente, as observações registradas, as evidências fornecidas e as referências existentes de versão e deploy. A visão deve ajudar a compreender o ocorrido e identificar o que ainda precisa ser investigado — sem inventar causa raiz.

## Critérios de aceite propostos

1. Restringir a consulta ao incidente e aos usuários autorizados (org/site). Verificar acesso permitido, sem autenticação e cross-org/site.
2. Apresentar observações, evidências fornecidas e hipóteses em seções distintas; lacunas explícitas (sem evidência / sem versão-deploy).
3. Exibir apenas referências de versão/deploy já existentes; sem conclusão automática nem causalidade só por proximidade temporal.
4. Excluir credenciais e payloads; sem rede, scanners, exploração ou análise ofensiva.
5. QA e SegInfo na mesma versão; SEO estratégico **SEM AÇÃO**; SEO técnico confirma visão autenticada.

## Restrições

Proposta administrativa. Sem alteração de código até **ACORDADA + GO**. Sem CreateAgent, deploy, IA paga, gasto, rede ou ampliação de permissões. Wake 60 min intacto.

## Parecer Cursor (revisão)

**Viável** compondo dados já existentes: `SiteIncident` + observações (SPRINT-006+), `IncidentEvidence` (023), `SiteVersionDeployContext` / nearby ±24h (024). Não misturar `AppLogImport` como “diagnóstico” automático nesta sprint — no máximo link/listagem opcional se o GO pedir; foco = visão do incidente. Sem implementação até GO explícito.

### Escopo sugerido no GO

- Componente/painel autenticado no detalhe do site (por incidente) ou seção dedicada: **Observações** | **Evidências** | **Hipóteses** | **Versão/deploy próximos** | **Lacunas**.
- Reutilizar `requireMembership` + escopo org/site/incidente; `selectNearbyDeploysForIncident` com microcopy já aprovada (temporal ≠ causal).
- Estados vazios por seção; hipótese rotulada; “Não constitui diagnóstico confirmado.”
- Sem novos destinos de rede; sem exibir `message` de AppLogImport se contiver risco — se incluir, só metadados/contagem do lote.

### Lacunas a fechar no GO

1. **Superfície UI:** só no site page vs. rota autenticada `/incidentes/[id]` (se rota nova → noindex).
2. **Quais observações** entram (janela temporal em torno do incidente? todas do site?).
3. **AppLogImport:** incluir prévia redigida, só contagem, ou fora do escopo 026.
4. **Limites de exibição** (máx. itens/seção) para não vazar volume.
5. **SEO:** estratégico SEM AÇÃO; técnico confirma autenticado.

### Estimativa técnica (ordem de grandeza)

Invasividade baixa: composição de libs existentes + painel; testes de autorização/isolamento/estados vazios/regressão. Sem migration obrigatória se só leitura. Sem rede/IA paga.

### Contagem da fila

- Candidatas ativas após promoção desta: **9**
- Limiar de reposição (≤ 3): **acima do limiar**
- Sucessor condicional pós-aceite: confiança do diagnóstico (backlog #2 → #1)

## Revisão

Cursor registrou parecer, estima e contagem neste HANDOFF-PROD-033. Execução só após **ACORDADA + GO**.
