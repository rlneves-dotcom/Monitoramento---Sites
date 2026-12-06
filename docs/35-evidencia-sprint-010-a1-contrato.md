# Evidência SPRINT-010 — contrato CONTINUIDADE_ADMIN (HANDOFF-PROD-017)

**Versão:** `sprint-010-continuidade` (branch `cursor/sprint-010-continuidade-c931`)  
**Data:** 2026-12-05 23:43 (America/Sao_Paulo)  
**Handoff:** HANDOFF-PROD-017

## Falha observada (ciclo real PROD-016)

| Item | Evidência |
|---|---|
| A1 | `Build-HandoffPrompt` restringia o GPT aos arquivos do handoff e proibia novo ID; o pedido de continuidade pedia avaliar rascunho/dívida e criar proposta → GPT adiou promoção; Cursor encerrou 23:39:35 com `nao encaminhar` |

## Correção (contrato administrativo)

| Peça | Mudança |
|---|---|
| `scripts/lib/handoff-continuity.ps1` | `Get-ContinuityAdminContext`, `Test-IsContinuityAdminPara` |
| `scripts/continue-after-ok.ps1` | Embute contexto mínimo (rascunho, dívida/bloqueio, evidência); marca `modo: CONTINUIDADE_ADMIN`; proposta **no mesmo ID** |
| `scripts/invoke-gpt-handoff.ps1` | `Build-ContinuityAdminPrompt`: permite materializar um `docs/NN-sprint-*.md`; transição `AGUARDANDO_CURSOR` no mesmo ID; sem novo HANDOFF; sem `src/` |
| `docs/handoff/continuidade-pos-aceite.md` | Contrato alinhado ao prompt |

## Testes (mesma versão)

- `scripts/tests/sprint-010-coalesce.ps1` → detector, contexto, prompt, fluxo elegível (embute rascunho + stub invoke), fluxo `nao encaminhar` → `SKIP_RASCUNHO_BLOQUEADO`
- `scripts/tests/handoff-reliability.ps1` → PASS esperado

## Pareceres

| Especialista | Veredito |
|---|---|
| Handoff-ops | **APROVADO** — conflito de contrato resolvido sem ampliar permissões genéricas |
| QA | **APROVADO** — caminhos elegível e bloqueio cobertos |
| SegInfo | **APROVADO** — contexto embutido; escrita limitada a `docs/NN-sprint-*.md` + handoff; sem `src/` |
| SEO técnico | SEM AÇÃO |
| Produto | Aguardando |

## Correção de parsing (mesmo ID, retorno GPT)

| Item | Evidência |
|---|---|
| Causa | Here-string com `$Id:` (drive-qualified) em `Build-ContinuityAdminPrompt` → ParserError linha ~281 |
| Fix | `${Id}` em todos os prompts; gate `Parser::ParseFile` + DryRun do orquestrador em `sprint-010-coalesce.ps1` |
| Resultado | PARSE_OK; invoke DryRun sem “Variable reference is not valid”; ALL PASS |

Rascunho de feature **permanece** com `nao encaminhar` até verificação do contrato no fluxo real.

## Restrições

Wake 60 min e coalescência intactos. Sem feature/GO automático/CreateAgent/deploy/gasto. Teste real de proposta de revisão após aceite + OK (rascunho elegível).
