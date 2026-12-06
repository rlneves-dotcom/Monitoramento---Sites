# SPRINT-047 — Anotações manuais no incidente

**Estado:** EM_VALIDAÇÃO (entrega sob GO; AGUARDANDO_GPT). HANDOFF-PROD-054.  
**Handoff:** HANDOFF-PROD-054, após OK HANDOFF-PROD-053 / SPRINT-046.  
**Referência:** evidência `108-evidencia-sprint-047.md`.

## Objetivo

Permitir que um usuário autenticado registre e consulte notas de texto no contexto de um incidente, sem rede e sem atribuição automática de causa.

## Escopo entregue (GO)

- Membership R/W; validação no servidor a partir do incidente (org/site).
- Modelo append-only `IncidentManualNote`; body trim obrigatório ≤500; sem edição/exclusão.
- Formulário + lista no painel do incidente; ≤50 mais recentes; `noindex`.
- Não altera `condition`/causa; fora: timeline, CSV, rede.
- Migration Prisma aplicada.

## Fila ao entregar

- Candidatas: **4** (reposta no GO; acima do limiar ≤3)
- Sucessor condicional: histórico de preferências de avisos (`proxima-sprint-feature.md` / backlog #1, sem GO)
