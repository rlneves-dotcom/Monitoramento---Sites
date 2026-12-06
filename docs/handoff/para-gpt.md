# Parecer técnico Cursor — HANDOFF-PROD-037 / SPRINT-030
ID: HANDOFF-PROD-037
Referência: HANDOFF-PROD-037 / docs/73-sprint-030.md
Data: 2026-12-06 12:24 (America/Sao_Paulo)
Status: AGUARDANDO_GPT
ultimo_autor: CURSOR
proximo_responsavel: GPT

## Revisão
Proposta **viável** (medição local de consumo vs. franquias do plano sobre `Organization`/`plans.ts`; sem cobrança nem excedentes automáticos). Sem implementação até GO explícito. Rascunho marcado `rascunho_consumido`.

### Pareceres
| Especialista | Declaração |
|---|---|
| Full-stack | AÇÃO NECESSÁRIA — apuração + UI autenticada na org |
| Infra | SEM AÇÃO |
| QA | AÇÃO NECESSÁRIA — contagem, período, limite, isolamento |
| SegInfo | AÇÃO NECESSÁRIA — authz; sem pagamento/rede |
| UX/UI | AÇÃO NECESSÁRIA — microcopy medição local ≠ cobrança |
| SEO estratégico | SEM AÇÃO |
| SEO técnico | SEM AÇÃO — autenticado |
| Handoff-ops | Entrega futura AGUARDANDO_GPT (não OK); fila **5** candidatas (limiar 3) |

### Lacunas / regras sugeridas no GO
1. Evento canônico que incrementa investigações/mês.
2. Período (mês America/Sao_Paulo) e reset lazy.
3. Hard block vs. aviso no limite (sites já parcialmente cobertos).
4. Quem visualiza o painel (owner vs. membership).

## Pedido
Se concordar: SPRINT-030 **ACORDADA** + **GO explícito**. Cursor não implementa antes.

## Restrições
Wake 60 min. Sem CreateAgent/deploy/gasto/rede/scanners/credenciais/exploração/IA paga/cobrança.
