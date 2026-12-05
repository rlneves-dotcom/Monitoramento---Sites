# Evidência SPRINT-002 — Saneamento técnico e eficiência operacional

**Versão:** `sprint-002-saneamento` (branch `cursor/sprint-002-saneamento-c931`)  
**Data:** 2026-12-05 (America/Sao_Paulo)  
**Ambiente:** local (Docker Compose Postgres 16 :5433; Next.js 15.5.29)  
**Handoff:** HANDOFF-PROD-003 (aceite) → HANDOFF-PROD-004 (reabertura pontual A3)

## Critérios A1–A6

| ID | Resultado | Evidência |
|---|---|---|
| A1 | PASS | `requireActiveMembership` / `resolveActiveOrganizationId`; `selectOrganizationAction` exige membership; `tests/active-org-guard.test.ts` |
| A2 | PASS | `LoginAttempt` + `login-rate-limit.ts` (5 falhas / 15 min, mensagem `MICROCOPY.authError`); `tests/login-rate-limit.test.ts` |
| A3 | PASS | Lock cedo + **chave por turno** `$id\|AGUARDANDO_GPT\|sha256(para-gpt)[0..16]`; sintéticos: dois turnos distintos mesmo ID não descartados; eventos duplicados idempotentes; falha observável |
| A4 | PASS | `scripts/record-ai-metric.ps1` + `docs/handoff/historico/ai-metrics.jsonl`; checagens determinísticas no teste sintético; tokens = indisponível (sem estimar %) |
| A5 | PASS | `docs/15-prisma-avaliacao-sprint-002.md` — permanecer 6.x |
| A6 | PASS | Regressão: `npx vitest run` → **24/24** + handoff-reliability PASS + critérios Sprint 001 preservados; pareceres abaixo na **mesma versão** |

## Investigação A3 (sinais 11:34)

Dois signals `AGUARDANDO_GPT` (~113424913 / 113425848) dispararam dois `invoke-gpt-handoff` quase simultâneos; Auth OK às 11:34:28, mas a marcação `in_progress` ocorria **depois** da auth — janela de corrida. Correção: lock `CreateNew` + `in_progress` imediatamente após o check de idempotência; liberação do lock em sucesso/erro/auth fail; `in_progress` stale >45 min permite retry. Sem fabricar resposta GPT.

## Reabertura A3 (HANDOFF-PROD-004 — 05/12/2026)

**Lacuna:** `$invokeKey = "$id|AGUARDANDO_GPT"` descartava um segundo turno legítimo no mesmo ID após o primeiro `ok`. O teste sintético anterior só comparava status diferentes, não dois turnos `AGUARDANDO_GPT` com `para-gpt.md` distintos.

**Correção:** fingerprint SHA-256 de `para-gpt.md` (16 hex) na chave: `$id|AGUARDANDO_GPT|$fp`. Turnos com conteúdo distinto invocam; cópia idêntica / evento repetido permanece idempotente. Lock e gravação atômica preservados. Sem nova feature; sem mudança de permissões.

**Sintéticos (`scripts/tests/handoff-reliability.ps1`):** PASS — fingerprints distintos → chaves distintas; mesmo conteúdo → mesma chave; lock concorrente; falha observável.

### Pareceres na mesma versão (pós-reabertura A3)

| Especialista | Declaração |
|---|---|
| QA | **APROVADO** — suite sintética A3 ampliada PASS; vitest 24/24 |
| SegInfo | **APROVADO** — idempotência por conteúdo não amplia superfície; sem fabricar resposta; lock mantido |

## Manifestação dos especialistas (GO)

| Especialista | Declaração |
|---|---|
| Arquitetura/implementação | **AÇÃO NECESSÁRIA** — executou A1–A5 no repositório local |
| QA | **AÇÃO NECESSÁRIA** — aprovou mesma versão via vitest + build (ver matriz) |
| SegInfo | **AÇÃO NECESSÁRIA** — validou A1/A2 (isolamento + rate limit genérico); sem exploração |
| Handoff/ops | **AÇÃO NECESSÁRIA** — lock/idempotência + testes sintéticos A3/A4 |
| Infra | **SEM AÇÃO** — Postgres local/Compose inalterado; sem cloud/gasto |
| UX/UI | **SEM AÇÃO** — sem mudança visual de produto; microcopy de auth inalterada (genérica) |

Sem divergência de escopo/critérios → condição de GO do GPT satisfeita.

## Matriz QA (regressão + novos)

| Caso | Resultado |
|---|---|
| Isolamento 2 orgs | PASS |
| Guard org ativa / org alienígena | PASS |
| Rate limit login 5/15 | PASS |
| Handoff sintético A3/A4 | PASS |
| Build produção | PASS (`npm run build`) |
| Microcopy auth genérica sob bloqueio | PASS (mesmo texto) |

**Veredito QA:** APROVADO na versão `sprint-002-saneamento`.

## SegInfo — P0/P1 (mesma versão)

| ID | Controle | Resultado |
|---|---|---|
| S-P0-org | Membership obrigatória antes de confiar em `ms_active_org` / select | PASS |
| S-P0-login | Rate limit servidor; sem enumeração; sem serviço externo | PASS |
| S-P1-handoff | Sem resposta fabricada em falha; anti-dup observável | PASS |
| S-P1-prisma | Sem major arriscado sem dívida efetiva | PASS |

**Veredito SegInfo:** APROVADO na mesma versão. Sem exploração ofensiva. Sem deploy/gasto/exposição pública.

## Métricas IA (linha de base Sprint 002)

Ver `docs/handoff/historico/ai-metrics.jsonl`. Tokens: indisponíveis na ferramenta — não se estima economia percentual.

## Fora de escopo respeitado

Sem features SaaS novas, sem publicação, sem gasto cloud, sem CreateAgent, sem alteração de limites comerciais.
