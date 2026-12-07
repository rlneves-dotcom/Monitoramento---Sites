# SPRINT-037 — Hipóteses assistidas de diagnóstico

**Estado:** CONCLUÍDA (aceite GPT, HANDOFF-PROD-044 OK @ `219cfdf`).  
**Handoff:** HANDOFF-PROD-044, após OK HANDOFF-PROD-043 / SPRINT-036.  
**Referência:** backlog #1; sem dívida aberta reportada. Doc: `87-sprint-037.md` / evidência `88-evidencia-sprint-037.md`.

## Objetivo

Sugerir hipóteses de diagnóstico a partir de **evidências/sinais já importados**, com o que as sustenta e o que falta — revisão humana obrigatória; **sem alteração automática**.

## Catálogo entregue

| Template | Sinais mínimos |
|---|---|
| Falha recorrente na verificação | Duas verificações distintas do mesmo alvo/tipo, momentos diferentes, mesma assinatura de falha. |
| Divergência entre fontes | Duas fontes distintas com resultados incompatíveis na janela do incidente. |
| Recuperação observada após falha | Falha e sucesso posterior na mesma verificação/alvo, ordem temporal confirmável. |

Descarte só na sessão; aceite explícito → `IncidentEvidence` hipótese (dedupe). Confiança 027; aceite bloqueado se indisponível.

## Contagem da fila ao encerrar

- Candidatas ativas: **4** (acima do limiar ≤3)
- Sucessor condicional: resumo de saúde na home autenticada (`proxima-sprint-feature.md`, sem GO)
