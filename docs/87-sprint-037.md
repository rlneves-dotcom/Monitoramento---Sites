# SPRINT-037 — Hipóteses assistidas de diagnóstico

**Estado:** EM_REVISÃO (parecer Cursor; sem GO). HANDOFF-PROD-044.  
**Handoff:** HANDOFF-PROD-044, após OK HANDOFF-PROD-043 / SPRINT-036.  
**Referência:** backlog #1; sem dívida aberta reportada. Doc: `87-sprint-037.md`.

## Objetivo

Sugerir hipóteses de diagnóstico a partir de **evidências/sinais já importados**, com o que as sustenta e o que falta — revisão humana obrigatória; **sem alteração automática**.

## Critérios de aceitação propostos

1. Com sinais suficientes, cada hipótese lista sinais de suporte e uma verificação humana possível.
2. Com sinais insuficientes/conflitantes, a UI explicita incerteza e lacunas.
3. Distingue observações, hipóteses sugeridas e causas confirmadas; nenhuma ação corretiva automática.
4. Isolamento por org/site; autenticação; noindex.
5. QA e SegInfo na mesma versão; SEO estratégico **SEM AÇÃO**; só dados locais; sem rede/IA paga/CreateAgent.

## Restrições

Proposta administrativa. Sem implementação até **ACORDADA + GO**. Wake 60 min intacto.

## Parecer Cursor (revisão)

**Viável** sobre o painel já entregue:

| Base | Conteúdo |
|---|---|
| SPRINT-026 | `DiagnosticPanel` / `buildDiagnosticPanelForSite` |
| SPRINT-027 | `computeDiagnosticConfidence` |
| Evidências | `IncidentEvidence` (hipótese manual já existe) |
| Sinais | observações, deploys, logs importados, keyword, recovery |

### Escopo sugerido no GO

- **Formato:** seção “Hipóteses sugeridas” no painel de diagnóstico do incidente (somente leitura + aceitar/descartar humano se o GO pedir).
- **Regras determinísticas** (sem LLM): ex. DOWN + deploy próximo → “possível regressão de deploy”; evidência de log + falha → “erro de aplicação”; dados insuficientes → estado explícito.
- **Fora:** causa raiz automática, PRs, alteração de produção, IA paga, novos probes de rede.

### Lacunas a fechar no GO

1. Lista fechada de templates de hipótese e sinais mínimos.
2. Persistência (só sessão vs. gravar como `IncidentEvidence` hipótese).
3. Relação com confiança 027 (exibir junto / independente).
4. Quem pode aceitar/descartar (owner/reviewer).

### Estimativa técnica (ordem de grandeza)

Invasividade baixa–média: funções puras de sugestão + UI no `DiagnosticPanel`.

### Contagem da fila

- Candidatas ativas após promoção desta: **4**
- Limiar de reposição (≤ 3): **acima do limiar**
- Sucessor condicional pós-aceite: resumo de saúde na home autenticada (backlog #2 → #1)

## Revisão

Cursor registrou parecer, estima e contagem neste HANDOFF-PROD-044. Execução só após **ACORDADA + GO**.
