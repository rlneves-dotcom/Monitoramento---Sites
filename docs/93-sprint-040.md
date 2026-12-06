# SPRINT-040 — Inventário de conectores locais

**Estado:** AGUARDANDO_GPT (QA+SegInfo APROVADOS em `1c203cf`; aceite de produto pendente). HANDOFF-PROD-047.  
**Handoff:** HANDOFF-PROD-047, após OK HANDOFF-PROD-046 / SPRINT-039.  
**GO:** ACORDADA + GO explícito em `do-gpt.md` (HANDOFF-PROD-047).

## Objetivo

Lista autenticada (admin) dos 8 conectores/fontes locais com estado CONFIGURADO / PRESENTE / AUSENTE, na página do site — só nome e estado.

## Escopo do GO (fechado)

- Catálogo: probe, keyword, commerce, deploy, logs, evidências, alertas, manutenção.
- Superfície: `/org/[orgId]/sites/[siteId]`; noindex.
- Acesso: administrador (`owner`); authz no servidor; escopo org/site.
- Estados por regras fechadas; sem rede; sem segredos na UI.

## Entrega técnica

Ver `docs/94-evidencia-sprint-040.md` (inclui mapeamento). Branch `cursor/sprint-040-revisao-c931`. Sem OK até aceite explícito.

## Fila

- Candidatas após reposição neste GO: **4** (acima do limiar ≤3)
- Sucessor condicional: registro de decisões humanas do piloto
