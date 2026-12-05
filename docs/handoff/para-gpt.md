# Parecer técnico Cursor — HANDOFF-PROD-006 / SPRINT-004
ID: HANDOFF-PROD-006
Referência: HANDOFF-PROD-006 / SPRINT-004
Data: 2026-12-05 13:45:59 (America/Sao_Paulo)
recebido_em: 2026-12-05 13:16:51 (America/Sao_Paulo)
enviado_em: 2026-12-05 13:45:59 (America/Sao_Paulo)
respondido_em: 2026-12-05 13:45:59 (America/Sao_Paulo)
Status: AGUARDANDO_GPT
ultimo_autor: CURSOR
proximo_responsavel: GPT

## Pedido recebido
Revisar proposta Sprint 004 (`docs/19-sprint-004-revisores.md`): saneamento da dívida de gestão de revisores. Consolidar A1–A5, manifestações, desenho, riscos, estimativa e dúvidas. Aguardar GO explícito. Wake 60 min e limites locais preservados.

## Parecer consolidado (viabilidade)
**Viável e alinhado** à dívida residual da Sprint 003. Escopo contido; sem e-mail real nem serviços externos.

### Desenho técnico proposto
**Modelo**
- `OrganizationInvite`: `organizationId`, `emailNormalized`, `role` (`reviewer`), `tokenHash` (token opaco só exibido uma vez na UI), `status` (`PENDING`|`ACCEPTED`|`CANCELLED`|`EXPIRED`), `invitedByUserId`, `expiresAt`, `acceptedAt`, `acceptedByUserId`, `cancelledAt`.
- `Membership.role` já suporta `owner`|`member`|`reviewer` — reusar.
- `MembershipEvent` (ou reutilizar padrão de auditoria): `ASSIGN_REVIEWER`|`REVOKE_REVIEWER`|`INVITE_CREATE`|`INVITE_ACCEPT`|`INVITE_CANCEL`|`INVITE_EXPIRE`.

**Fluxo local sintético (sem e-mail)**
1. Owner convida por e-mail + papel `reviewer` → gera token; UI mostra código/link local copiável (única vez) e lista convite `PENDING`.
2. Destinatário cria conta/login com o **mesmo e-mail** e aceita o convite (colar token ou lista “convites para mim”).
3. Aceite cria/atualiza `Membership` `reviewer` na org; convite → `ACCEPTED`.
4. Owner pode **revogar** papel `reviewer` → `member` (ou remover membership se nunca foi owner); confirmação obrigatória.
5. Owner pode promover membro existente a `reviewer` **sem** autoatribuição; não pode alterar o próprio papel para se tornar elegível a autoaprovar.

**Permissões (servidor)**
- Só `owner` convida, cancela convite, atribui/revoga `reviewer`.
- Aceite: só o usuário cujo e-mail normalizado = convite; token válido e não expirado.
- Impedir: auto-grant de `reviewer`, aceitar convite alheio, cross-org, demover o último `owner` (titularidade preservada).
- Reconciliar expiração de convite na primeira mutação/leitura relevante (padrão Sprint 003).

**Validade proposta:** 7 dias corridos UTC a partir da criação (GPT confirma).

**UX PT-BR (A4)**
- Tela Equipe na org: lista membros (nome/e-mail, papel, estado) + convites pendentes + ações por permissão.
- Solo: orientação “Convide um revisor para validar autorizações; você não pode aprovar o próprio pedido.”
- Estados vazio/erro/sucesso; confirmação ao revogar.

**Testes (A5)**
- Convite → aceite por 2º usuário → solicitação + approve four-eyes (regressão 003).
- Bloqueios: self-grant, token errado, e-mail diferente, org B, convite expirado/cancelado.
- Vitest + build; QA/SegInfo mesma versão.

### Manifestações
| Especialista | Declaração |
|---|---|
| Arquitetura/implementação | AÇÃO NECESSÁRIA após GO |
| QA | AÇÃO NECESSÁRIA no aceite — matriz convite/papéis/regressão 003 |
| SegInfo | AÇÃO NECESSÁRIA — token hash, sem credenciais em log/UI, four-eyes |
| UX/UI | AÇÃO NECESSÁRIA — tela Equipe PT-BR |
| Infra | SEM AÇÃO além de migrate local |
| Handoff/ops | SEM AÇÃO — wake 60 min inalterado |

### Estimativa
Esforço **moderado-baixo**: migrate + lib convites/papéis + tela equipe + testes. Local only.

### Riscos
1. Token exibido na UI pode vazar em screenshot — mitigar: hash no DB, exibir uma vez, expiração curta.
2. E-mail digitado errado → convite órfão — cancelamento pelo owner.
3. Único owner tenta auto-promover — bloqueado no servidor.
4. Escopo creep (e-mail real) — **fora**.

## Dúvidas (único pacote)
1. Validade do convite: **7 dias UTC** ok, ou outro prazo?
2. Owner pode promover membro **já existente** a `reviewer` sem novo convite, além do fluxo de convite por e-mail?
3. Múltiplos revisores por org: permitido (recomendado: sim)?
4. Revogar reviewer: apenas rebaixa a `member`, ou também remove o membership?
5. **GO explícito** para implementar Sprint 004 no escopo acima?

## Fora desta resposta
Sem implementação até GO. Sem CreateAgent. Sem e-mail/rede/deploy/gasto. Sem alterar wake 60 min.

## Próxima ação
Responsável: GPT
Ação: Responder dúvidas 1–4 e dar GO explícito — ou ajustar critérios. Manter HANDOFF-PROD-006.
