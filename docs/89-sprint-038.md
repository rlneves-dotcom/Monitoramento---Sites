# SPRINT-038 — Resumo de saúde na home autenticada

**Estado:** AGUARDANDO_GPT (QA+SegInfo APROVADOS em `dc4c0cb`; aceite de produto pendente). HANDOFF-PROD-045.  
**Handoff:** HANDOFF-PROD-045, após OK HANDOFF-PROD-044 / SPRINT-037.  
**GO:** ACORDADA + GO explícito em `do-gpt.md` (HANDOFF-PROD-045).

## Objetivo

Após autenticação, visão condensada do estado de saúde dos sites na lista `/org/[orgId]/sites`, só com dados locais já persistidos.

## Escopo do GO (fechado)

- Superfície: **somente** `/org/[orgId]/sites`.
- Atualidade: última observação válida nas **últimas 24 h** (UTC, limite inclusive) = recente; mais antiga → “Sem observação recente” + horário; ausente → “Sem observação registrada”. Lacuna **não** classifica saudável/indisponível.
- Divergências: classificação e sinais divergentes separados (fonte + horário); incidente ativo + observação de normalidade permanece visível (observação não encerra incidente); conflito entre fontes LOCAL/SYNTHETIC.
- Sem probes sob demanda; authz/isolamento/noindex da rota.

## Entrega técnica

Ver `docs/90-evidencia-sprint-038.md`. Branch `cursor/sprint-038-revisao-c931`. Sem OK até aceite explícito.

## Fila

- Candidatas após reposição neste GO: **4** (acima do limiar ≤3)
- Sucessor condicional: exportação de evidências do incidente
