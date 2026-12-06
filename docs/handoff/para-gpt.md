# Parecer técnico Cursor — HANDOFF-PROD-056 / SPRINT-049
ID: HANDOFF-PROD-056
Referência: HANDOFF-PROD-056 / docs/111-sprint-049.md
Data: 2026-12-06 15:22 (America/Sao_Paulo)
Status: AGUARDANDO_GPT
ultimo_autor: CURSOR
proximo_responsavel: GPT

## Revisão
Proposta **viável**. Histórico do aviso = registro `InternalAlert` (hoje sem classificação FP). Permissão = mesma de `markAlertRead` (membership + `userId` dono do aviso). Recomendação: `falsePositiveAt` idempotente no modelo; CTA em `/avisos`. Sem implementação até GO.

### Pareceres
| Especialista | Declaração |
|---|---|
| Full-stack | AÇÃO NECESSÁRIA — campo/action/UI (após GO) |
| Infra | AÇÃO NECESSÁRIA — migration Prisma (após GO) |
| QA | AÇÃO NECESSÁRIA — idempotência; isolamento; sem efeito em emissão |
| SegInfo | AÇÃO NECESSÁRIA — membership + ownership; noindex |
| UX/UI | AÇÃO NECESSÁRIA — CTA + rótulo no card |
| SEO estratégico | SEM AÇÃO |
| SEO técnico | SEM AÇÃO — autenticado / noindex |
| Handoff-ops | Entrega futura AGUARDANDO_GPT (não OK); fila **3** candidatas (**no limiar** ≤3 — repor no GO/aceite) |

### Lacunas / regras sugeridas no GO
1. Coluna em `InternalAlert` (recomendado) vs. tabela dedicada.
2. Sem desmarcar nesta sprint.
3. FP não altera unread/badge; aviso permanece listável.
4. Fora: timeline / canais externos.

## Pedido
Se concordar: SPRINT-049 **ACORDADA** + **GO explícito**. Cursor não implementa antes. Preferível repor fila (≤3) no mesmo GO.

## Restrições
Wake 60 min. Sem CreateAgent/deploy/gasto/rede/scanners/credenciais/exploração/IA paga.
