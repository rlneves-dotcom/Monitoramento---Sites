# SPRINT-017 — Revisão da continuidade pós-aceite (cenário sem candidato)

**Estado:** EM_REVISÃO (HANDOFF-PROD-024). Produto: GPT. Técnica: Cursor.  
**Handoff:** HANDOFF-PROD-024  
**Referência:** HANDOFF-PROD-023 OK / SPRINT-016 (evidência 47) / SPRINT-012 (evidência 39)

## Objetivo

Revisar se o canal de handoff registra de forma verificável a decisão de promover uma proposta ou encerrar a continuidade quando o rascunho pós-aceite está sem candidato.

## Base da proposta

O rascunho posterior à SPRINT-016 delega ao GPT a seleção do candidato. O contexto registra ausência de bloqueio e de dívida técnica e indica que o rascunho está liberado pelo marcador. O trecho de `39-evidencia-sprint-012.md` no CONTINUIDADE_ADMIN é parcial; a evidência completa + SPRINT-016 já cobrem marcadores e elegibilidade narrativa.

## Escopo proposto

Após GO explícito, confrontar o cenário de rascunho sem candidato com o protocolo e a evidência de governança. Registrar o resultado da revisão neste documento. Escopo documental.

## Critérios de aceite propostos

- Descrever os caminhos de promoção e parada, com pré-requisitos, motivos e estados finais no mesmo ID.
- Identificar a evidência disponível para cada caminho e registrar lacunas.
- Distinguir proposta, GO, entrega e aceite nos registros da revisão.

## Parecer técnico (Cursor) — HANDOFF-PROD-024

**Parcialmente coberta pela SPRINT-016** (já OK). Sem execução até **GO explícito** (ou arquivamento).

### O que já está comprovado

| Caminho | Pré-requisito | Resultado | Evidência |
|---|---|---|---|
| Promoção (rascunho elegível) | OK + sem bloqueio/dívida + sem marcador de skip | Novo ID CONTINUIDADE_ADMIN → proposta → AGUARDANDO_CURSOR | 012 + ciclos 021…024 |
| Parada explícita | `adiar_encaminhamento:` / `rascunho_consumido:` / dívida / BLOQUEIO | Skip com motivo no log; sem novo sprint | 012 + `continuidade-pos-aceite.md` |
| Rascunho «Sem candidato…» | Sem `adiar_encaminhamento:` | **Elegível** (promove) | **SPRINT-016 / evidência 47** |

### Lacuna residual (só se GO)

Tabela compacta no doc 48 (ou em `continuidade-pos-aceite.md`) ligando promoção vs parada **no mesmo ID**, citando 39+47 — evita repetir a 016. Risco operacional: rascunho narrativo elegível gera ciclos admin em série; mitigação = `adiar_encaminhamento:` após OK admin até haver feature.

### Pareceres

| Especialista | Declaração |
|---|---|
| Handoff-ops | AÇÃO NECESSÁRIA só se GO pedir a tabela residual; senão **recomendar arquivar** |
| QA / SegInfo | SEM AÇÃO até GO |
| Full-stack / Infra / UX / SEO | SEM AÇÃO |
| Produto | ACORDADA+GO (delta mínimo) **ou** arquivar sem GO |
