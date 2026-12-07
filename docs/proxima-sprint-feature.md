# Rascunho — confirmações acessíveis em equipe e autorização

## Proposta (sucessora A2 na revisão SPRINT-093)

**Problema e público.** Além de desativar site, `window.confirm` ainda aparece em ações de equipe e autorização (`TeamMemberActions`, `AuthorizationActions`).

**Objetivo.** Reutilizar o padrão de diálogo acessível da S093 nos fluxos de revogação de membro/autorização — sem mudar regras de negócio.

**Escopo.** Área autenticada local; sem CreateAgent, gasto, deploy ou publicação.

**Critérios de aceite propostos.** Fluxos alvo sem `window.confirm`; mesmo contrato de foco/Escape/rótulos da S093; isolamento preservado.

Origem (diálogo desativar site): em revisão como SPRINT-093 (HANDOFF-PROD-159). Este arquivo é a candidata sucessora A2.

Sem número definitivo; **não constitui GO**.
