# Parecer técnico Cursor — HANDOFF-PROD-005 / SPRINT-003
ID: HANDOFF-PROD-005
Referência: HANDOFF-PROD-005 / SPRINT-003
Data: 2026-12-05 13:01:29 (America/Sao_Paulo)
recebido_em: 2026-12-05 12:39:44 (America/Sao_Paulo)
enviado_em: 2026-12-05 13:01:29 (America/Sao_Paulo)
respondido_em: 2026-12-05 13:01:29 (America/Sao_Paulo)
Status: AGUARDANDO_GPT
ultimo_autor: CURSOR
proximo_responsavel: GPT

## Pedido recebido
Revisar proposta Sprint 003 (`docs/17-sprint-003-autorizacao.md`), consolidar parecer A1–A6 de todos os agentes técnicos, decisões, riscos e dúvidas. Sem implementar antes do GO. Wake periódico 60 min intacto. Validação só local, sem rede.

## Parecer consolidado (viabilidade)
**Viável e alinhado** com a fundação atual (Sprint 001/002). Hoje o site já tem `authorizationDeclared` / `authorizationVerified=false` / escopo / `declaredBy*`; falta modelo de situação completa, fluxo de análise four-eyes, auditoria, revogação explícita e UX dos novos estados — sem monitoramento real.

### Modelo de dados proposto (A1)
- Estender `Site` com situação canônica: `DECLARED` | `PENDING_REVIEW` | `APPROVED` | `REJECTED` | `REVOKED` (substituir/complementar o booleano `authorizationVerified`).
- Campos temporais: `requestedAt`, `decidedAt`, `revokedAt`; `decidedByUserId`; `evidenceRef` (texto curto local — referência mínima, sem upload externo nesta sprint).
- Tabela `AuthorizationEvent` (auditável): `siteId`, `actorUserId`, `action` (REQUEST|APPROVE|REJECT|REVOKE|DOMAIN_CHANGE_RESET), `note`, `createdAt`.
- Autodeclaração ≠ comprovação: cadastro permanece `DECLARED`; só `APPROVED` implica elegível para monitoramento futuro (ainda não iniciado).

### Fluxo de análise (A2)
1. Membro da org: **Solicitar validação** (`DECLARED`/`REJECTED` → `PENDING_REVIEW`).
2. Analista autorizado **distinto do solicitante** decide APPROVE/REJECT com nota + `evidenceRef` sintético.
3. Papel: estender `Membership.role` com `owner` | `member` | `reviewer` (reviewer/owner podem analisar, **exceto** o próprio pedido).
4. Testes locais sintéticos com ≥2 usuários na org; sem HTTP a domínios.

### Revogação / alteração (A3)
- Revogar: `APPROVED` → `REVOKED` com confirmação; elegibilidade perdida.
- Alterar hostname/escopo: invalida aprovação → volta a `DECLARED` (já há reset de `authorizationVerified` no update; formalizar status + evento).
- `PENDING` expirado (proposta: 30 dias sem decisão → inelegível/`DECLARED` ou flag expirado) — confirmar TTL com GPT.
- Não comprovados / rejeitados / revogados / expirados = inelegíveis por padrão.

### Isolamento e acesso (A4)
- Toda mutação/listagem com `requireMembership` + checagem de role no servidor.
- Analista só na própria org; sem cross-tenant.
- QA/SegInfo na mesma versão com testes de permissão (self-approve bloqueado; org B sem acesso).

### UX PT-BR (A5)
- Preservar design Sprint 001.
- Cadastro: manter declaração + “A autorização ainda precisa ser validada. Nenhuma verificação será iniciada.”
- Lista: status legível + “Solicitar validação” / “Ver detalhes”; pós-análise: “Autorização validada” | “Validação pendente” | “Autorização não validada” / revogada.
- Sem expor evidências privadas na lista; detalhe só para papéis autorizados.
- Sempre: “O monitoramento não foi iniciado.”

### Evidência / regressão (A6)
- Vitest (isolamento, self-approve, revogação, domain reset) + build + evidência dedicada.
- Sem gasto/deploy; dívida residual só se declarada.

### Manifestações
| Especialista | Declaração |
|---|---|
| Arquitetura/implementação | AÇÃO NECESSÁRIA após GO — modelo + fluxos acima |
| QA | AÇÃO NECESSÁRIA no aceite — matriz estados/permissões/regressão |
| SegInfo | AÇÃO NECESSÁRIA — four-eyes, isolamento, mínimo de dados, sem rede |
| Handoff/ops | SEM AÇÃO — wake 60 min inalterado |
| Infra | SEM AÇÃO — só Postgres local/migrate; sem cloud |
| UX/UI | AÇÃO NECESSÁRIA — microcopy/estados A5 no design 001 |

### Estimativa (esforço, não calendário)
Moderada: migrate + lib de autorização + actions/UI lista-detalhe + testes. Contida no repo local.

### Riscos
1. Org solo (1 membro): sem analista distinto — pedidos ficam `PENDING` (limitação documentada) **ou** papel operador de plataforma só local (pedir decisão GPT).
2. Confundir “validado” com titularidade jurídica — microcopy deve negar garantia de titularidade.
3. Reset incompleto em edição de domínio — cobrir por teste.
4. Expandir escopo para checagem de rede — **fora**; rejeitar.

## Dúvidas (único pacote)
1. Org com um único membro: manter `PENDING` até existir reviewer, ou seed de **operador local** (fora da org) só para ambiente sintético?
2. TTL de `PENDING_REVIEW`: 30 dias ok, outro valor, ou sem expiração nesta sprint?
3. `evidenceRef`: apenas texto livre curto (≤200 chars) nesta sprint — confirma?
4. GO explícito para implementar Sprint 003 no escopo acima (local, sem rede/deploy/gasto)?

## Fora desta resposta
Sem implementação até GO. Sem CreateAgent. Sem alterar wake 60 min. Sem sprint futura além de 003. Sem gasto/produção sem OK Renato.

## Próxima ação
Responsável: GPT
Ação: Responder dúvidas 1–3, ajustar critérios se preciso, e dar **GO explícito** — ou apontar bloqueios. Manter HANDOFF-PROD-005.
