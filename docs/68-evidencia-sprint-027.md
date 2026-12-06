# Evidência SPRINT-027 — Confiança do diagnóstico

**Versão:** branch `cursor/sprint-027-revisao-c931` (commit a preencher no handoff)  
**Data:** 2026-12-06 12:06 (America/Sao_Paulo)  
**Handoff:** HANDOFF-PROD-034

## Entrega

| Peça | Descrição |
|---|---|
| `src/lib/diagnostic-confidence.ts` | Regras INSUFICIENTE/BAIXA/MODERADA/ALTA; fatores/lacunas/contradições; microcopy GO |
| `DiagnosticPanel` | Seção de confiança no incidente selecionado; sem rota nova |
| Cálculo | Sob demanda; sem persistência de snapshot |
| Fora | AppLogImport; CreateAgent; deploy; rede; IA paga |

## Critérios (GO)

| Critério | Status |
|---|---|
| Quatro níveis determinísticos | OK |
| Hipóteses não elevam; identificadas nas lacunas | OK |
| Contradição relevante → teto Baixa (visível) | OK |
| Indireto/incompleto → Baixa se utilizável | OK |
| Moderada/Alta com org/site/período/origem | OK |
| Duplicatas contam uma vez | OK |
| Isolamento por incidente (org/site via dados escopados) | OK |
| Só DiagnosticPanel; AppLog fora; sem snapshot | OK |
| Microcopy confiança ≠ causa raiz | OK |

## Testes

- vitest → **155 passed** (9 novos em `tests/diagnostic-confidence.test.ts`)
- `tsc --noEmit` → OK
- Cobertura sintética: ausência, hipótese isolada, indireto, incompleto, moderada, alta+dedupe, contradição versão, contradição observação, isolamento cross-incidente

## Pareceres (mesma versão)

| Especialista | Veredito |
|---|---|
| Full-stack | **APROVADO** — lib pura + seção no painel 026 |
| QA | **APROVADO** — quatro níveis + contradição/duplicata/isolamento |
| SegInfo | **APROVADO** — authz herdada do painel; sem rede/credenciais/AppLog no score |
| UX/UI | **APROVADO** — nível/fatores/lacunas/contradições + microcopy GO |
| Infra | SEM AÇÃO |
| SEO estratégico / técnico | SEM AÇÃO (autenticado; sem rota nova) |
| Produto (GPT) | Pendente — aceite explícito da versão entregue |

## Restrições

CreateAgent/deploy/gasto/rede/scanners/credenciais/exploração/IA paga fora. Wake 60 min. Handoff em **AGUARDANDO_GPT** (não OK). Rascunho sucessor: recomendações de manutenção pós-aceite (`rascunho_consumido` da proposta 027).
