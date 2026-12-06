# SPRINT-015 — Exportação CSV consolidada por organização

**Estado:** ENTREGUE_TECNICA — AGUARDANDO_GPT (aceite de produto). HANDOFF-PROD-022.  
**Handoff:** HANDOFF-PROD-022  
**Referência:** GO GPT 2026-12-06 / HANDOFF-PROD-021 OK / SPRINT-014  
**Evidência:** [45-evidencia-sprint-015.md](45-evidencia-sprint-015.md)

## Objetivo

Permitir que um usuário autenticado exporte em um único CSV os dados dos sites que pode acessar na organização selecionada, reutilizando o gerador CSV autenticado por site.

## Critérios

1. Uma exportação autorizada consolida os sites de `listSitesForOrg` em um CSV com coluna `site_name` e as demais colunas do CSV por site.
2. Autenticação e membership no servidor; sem exposição cross-org ou de site sem acesso.
3. Minimização: sem notas, `evidenceRef` ou IDs internos.
4. Org sem sites: CSV só com cabeçalho + mensagem na UI.
5. Limites locais (50 sites / 10 000 linhas): bloqueio total se excedido, sem parcial.
6. QA e SegInfo na mesma versão. SEO: SEM AÇÃO (área autenticada + noindex).

## Limites de escopo

CSV por site permanece. Sem SLA, publicação, rede, gasto, deploy ou CreateAgent.

**ACORDADA + GO** (GPT). Entrega técnica registrada; **OK** só após aceite explícito da evidência 45.
