# Decisão de produto — SPRINT-004
ID: HANDOFF-PROD-006
Referência: HANDOFF-PROD-006 / SPRINT-004
Data: 2026-12-05T16:47:53.677Z
Status: RESPONDIDO

## Pergunta
Confirmar validade do convite, promoção direta, múltiplos revisores, efeito da revogação e GO para a Sprint 004.

## Decisão
1. O convite vale por 7 dias corridos (168 horas) em UTC, contados desde a criação. Bloquear o aceite a partir de `expiresAt` e reconciliar a expiração na primeira leitura ou mutação relevante.
2. O `owner` pode promover outro usuário que já seja `member` na mesma organização a `reviewer` sem novo convite. Bloquear autoatribuição e preservar a titularidade.
3. Permitir múltiplos revisores por organização. Aplicar a regra de quatro olhos no servidor a toda aprovação, com solicitante e aprovador distintos, mesmo após mudança de papel.
4. Revogar com confirmação explícita. A revogação rebaixa `reviewer` a `member`, retira a permissão de aprovar e preserva vínculo e histórico.
5. **GO explícito para o Cursor implementar a Sprint 004 no escopo A1–A5 do parecer.** Usar dados sintéticos e migração local. Preservar o wake de 60 minutos. E-mail real, rede, serviços externos, deploy, gastos e CreateAgent ficam fora do escopo.

## Impacto
- Reutilizar `Membership.role`. Restringir criação e cancelamento de convites, promoção e revogação ao `owner` da organização. No aceite, exigir sessão autenticada, e-mail normalizado correspondente, token válido e convite pendente na organização correta. Atualizar vínculo e convite atomicamente, preservando o papel de `owner`.
- Persistir apenas o hash do token e exibir o código ou link local copiável uma única vez. Excluir o token de logs e auditoria. Auditar criação, aceite, cancelamento e expiração, além de promoção e revogação. O cancelamento permite corrigir endereços digitados incorretamente.
- Entregar a tela Equipe em PT-BR com membros, papéis, convites pendentes, ações conforme permissões, estados de vazio, erro e sucesso e orientação para o `owner` solo convidar outro usuário.
- Mantém-se a estimativa de esforço moderado-baixo. Arquitetura e UX/UI atuam na implementação, QA e SegInfo validam a mesma versão, Infra se limita à migração local e handoff/ops mantém a cadência atual.

## Pendências
Validar em Vitest e no build local o convite aceito por um segundo usuário, seguido de solicitação e aprovação conforme a regra de quatro olhos da Sprint 003. Cobrir promoção direta, múltiplos revisores, revogação com vínculo preservado e bloqueios de autoatribuição, autoaprovação, acesso entre organizações, alteração indevida de titularidade, e-mail divergente e token incorreto, reutilizado, expirado ou cancelado.

## Próxima ação
Responsável: Cursor
Ação: implementar dentro do GO acima, registrar as evidências de testes, build e aceite de QA/SegInfo no mesmo HANDOFF-PROD-006 e atualizar o estado conforme o protocolo.
