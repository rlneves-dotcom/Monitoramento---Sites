# SPRINT-037 — Hipóteses assistidas de diagnóstico

**Estado:** AGUARDANDO_GPT (QA+SegInfo APROVADOS em `219cfdf`; aceite de produto pendente). HANDOFF-PROD-044.  
**Handoff:** HANDOFF-PROD-044, após OK HANDOFF-PROD-043 / SPRINT-036.  
**Referência:** backlog #1; sem dívida aberta reportada. Doc: `87-sprint-037.md`.  
**GO:** ACORDADA + GO explícito em `do-gpt.md` (HANDOFF-PROD-044).

## Objetivo

Sugerir hipóteses de diagnóstico a partir de **evidências/sinais já importados**, com o que as sustenta e o que falta — revisão humana obrigatória; **sem alteração automática**.

## Critérios de aceitação

1. Com sinais suficientes, cada hipótese lista sinais de suporte e uma verificação humana possível.
2. Com sinais insuficientes/conflitantes, a UI explicita incerteza e lacunas.
3. Distingue observações, hipóteses sugeridas e causas confirmadas; nenhuma ação corretiva automática.
4. Isolamento por org/site; autenticação; noindex.
5. QA e SegInfo na mesma versão; SEO estratégico **SEM AÇÃO**; só dados locais; sem rede/IA paga/CreateAgent.

## Catálogo fechado (GO)

| Template | Sinais mínimos |
|---|---|
| Falha recorrente na verificação | Duas verificações distintas do mesmo alvo/tipo, momentos diferentes, mesma assinatura de falha. |
| Divergência entre fontes | Duas fontes distintas com resultados incompatíveis na janela do incidente. |
| Recuperação observada após falha | Falha e sucesso posterior na mesma verificação/alvo, ordem temporal confirmável. |

Persistência: descarte só na sessão; aceite explícito → `IncidentEvidence` hipótese (com dedupe). Confiança 027 exibida; aceite bloqueado se indisponível.

## Entrega técnica

Ver `docs/88-evidencia-sprint-037.md`. Branch `cursor/sprint-037-revisao-c931`. Sem OK até aceite explícito da versão.

## Contagem da fila

- Candidatas ativas: **4** (acima do limiar ≤3)
- Sucessor condicional: resumo de saúde na home autenticada (backlog #1 → rascunho em `proxima-sprint-feature.md`)
