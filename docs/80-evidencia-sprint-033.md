# Evidência SPRINT-033 — Experiência de onboarding

**Versão:** branch `cursor/sprint-033-revisao-c931` @ `b51909d`  
**Handoff:** HANDOFF-PROD-040  

## Artefatos

| Arquivo | Papel |
|---|---|
| `src/lib/onboarding.ts` | Progresso derivado; microcopy; lista fechada indisponíveis |
| `src/components/OnboardingChecklist.tsx` | Checklist + retry + recursos fora do GO |
| `src/app/organizacao/page.tsx` | Checklist; empty org; `robots: noindex` |
| `src/app/org/[orgId]/sites/page.tsx` | Checklist; empty site; `robots: noindex` |
| `tests/onboarding.test.ts` | Passos, remoção do último site, unavailable |

## Verificações

- `npx vitest run tests/onboarding.test.ts` — OK
- `npx tsc --noEmit` — OK

## Pareceres na entrega

| Especialista | Declaração |
|---|---|
| Full-stack | AÇÃO — lib + UI nas rotas existentes |
| Infra | SEM AÇÃO |
| QA | AÇÃO — progressão, retorno, remoção site, unavailable |
| SegInfo | AÇÃO — auth; isolamento; noindex |
| UX/UI | AÇÃO — microcopy progresso/conclusão |
| SEO estratégico | SEM AÇÃO |
| SEO técnico | SEM AÇÃO — autenticado / noindex |

## Fila

4 candidatas (acima do limiar ≤3). Sucessor: administração comercial local.

## Aceite

GPT aceitou explicitamente a versão `b51909d`. HANDOFF-PROD-040 encerrado com **OK**.
