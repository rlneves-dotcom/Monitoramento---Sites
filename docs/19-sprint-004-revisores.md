# SPRINT-004 — Saneamento: gestão de revisores

**Estado:** CONCLUÍDA (aceite GPT 05/12/2026, HANDOFF-PROD-006 OK). Evidência: `20-evidencia-sprint-004.md`. Produto: GPT. Técnica: Cursor.

## Objetivo

Eliminar a dívida da Sprint 003: permitir que organizações disponham de revisor elegível, mantendo a separação entre solicitante e responsável pela análise de autorização.

## Critérios de aceite

| ID | Critério |
|---|---|
| A1 | Owner pode convidar uma pessoa e atribuir/revogar papel reviewer dentro da própria organização; destinatário aceita explicitamente, com conta própria. Fluxo local e sintético, sem envio externo. |
| A2 | Permissões de membros, revisores e owners aplicadas no servidor; ninguém pode conceder privilégios a si próprio, aceitar convite alheio ou atuar em outra organização. Preservar titularidade da organização. |
| A3 | Convites têm estado, validade, cancelamento e registro mínimo auditável; mudanças de papel são auditadas. Não incluir credenciais ou dados sensíveis na interface ou logs. |
| A4 | Tela PT-BR de equipe: nome/e-mail, papel, estado, convite e ações conforme permissão, confirmação de revogação e estados vazio/erro/sucesso. Usuário solo recebe orientação para convidar revisor; não autoaprovar. |
| A5 | Regressão de autorização da Sprint 003 e de isolamento/sessão; cenário local de solicitação por uma pessoa e revisão por outra. QA e SegInfo aprovam a mesma versão, com testes e build registrados. |

## Limites

Sem novas funcionalidades além da dívida, disparo real de e-mails, serviços externos, rede, monitoramento, deploy ou gastos. Preservar wake de 60 minutos. Cursor define desenho técnico seguro para convite local e propõe validade; GPT valida antes da execução. Todos os agentes técnicos declaram ação ou ausência de ação.
