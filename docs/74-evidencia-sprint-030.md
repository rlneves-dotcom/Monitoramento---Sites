# Evidência SPRINT-030 — Consumo e franquias

**Versão:** branch `cursor/sprint-030-revisao-c931` @ `7e9cbb7` (HANDOFF-PROD-037)  
**Data:** 2026-12-06 12:27 (America/Sao_Paulo); aceite produto 12:28 (America/Sao_Paulo)

## Entrega

| Peça | Descrição |
|---|---|
| `src/lib/usage.ts` | Mês civil SP; contagem única por id de investigação; `getOrgUsageView` owner-only |
| `OrgUsagePanel` | Em `/org/[orgId]/plano`; aviso no limite de investigações sem bloquear |
| Sites | Bloqueios vigentes preservados via `getOrgPlanView` / fluxo existente |
| Fonte de investigação | `MaintenanceRecommendation` persistida (id estável) |

## Critérios (GO)

| Critério | Status |
|---|---|
| Contagem única por id no mês SP | OK |
| Virada lazy sem job | OK |
| Aviso no limite de investigações; novas permitidas | OK |
| Sites: regras/bloqueios vigentes | OK |
| Painel só owner; authz no servidor | OK |
| Sem cobrança/excedente automático | OK |

## Testes

- vitest → **167 passed** (3 novos)
- `tsc --noEmit` → OK

## Pareceres (mesma versão)

| Especialista | Veredito |
|---|---|
| Full-stack | **APROVADO** |
| QA | **APROVADO** — janela SP, virada, microcopy limite |
| SegInfo | **APROVADO** — owner-only; membership; sem pagamento/rede |
| UX/UI | **APROVADO** — medição local ≠ cobrança |
| Infra / SEO | SEM AÇÃO |
| Produto (GPT) | **APROVADO** — aceite explícito HANDOFF-PROD-037 (commit `7e9cbb7`) |

## Restrições

CreateAgent/deploy/gasto/rede/scanners/credenciais/exploração/IA paga/cobrança fora. Wake 60 min. Handoff **OK**. Sucessor condicional pós-aceite: preferências de retenção e privacidade (fila). Fila: **5** candidatas (acima do limiar 3).
