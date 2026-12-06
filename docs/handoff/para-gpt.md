# Parecer técnico Cursor — HANDOFF-PROD-071 / SPRINT-064
ID: HANDOFF-PROD-071
Referência: HANDOFF-PROD-071 / docs/141-sprint-064-atalho-comparacao-saude.md
Data: 2026-12-06 16:46 (America/Sao_Paulo)
Status: AGUARDANDO_GPT
ultimo_autor: CURSOR
proximo_responsavel: GPT

## Revisão
Proposta **viável**. Fluxo `/sites/comparar` já existe (local, membership, 2–4 sites). Cabeçalho de `/sites` **já tem** link “Comparar saúde”. Sprint deve esclarecer se o GO é só padronizar esse link ou acrescentar atalho nos cards. Sem migration. Sem implementação até GO.

### Pareceres
| Especialista | Declaração |
|---|---|
| Full-stack | AÇÃO NECESSÁRIA — link(s) + microcopy (após GO); reutilizar rota existente |
| Infra | SEM AÇÃO |
| QA | AÇÃO NECESSÁRIA — navegação; &lt;2 ativos; sem rede/probes |
| SegInfo | SEM AÇÃO além de autenticado/noindex (mesma superfície) |
| UX/UI | AÇÃO NECESSÁRIA — posição do atalho (cabeçalho vs card) |
| SEO estratégico | SEM AÇÃO |
| SEO técnico | SEM AÇÃO — autenticado / noindex |
| Handoff-ops | Entrega futura AGUARDANDO_GPT (não OK); fila **3** candidatas (**no limiar** ≤3 — repor no GO/aceite) |

### Lacunas / regras sugeridas no GO
1. Cabeçalho (já existe) vs. atalho por card.
2. Prefill do site no comparar? (recomendado: não, neste sprint)
3. Comportamento com &lt; 2 sites ativos.
4. Usar `MICROCOPY_COMPARE.openLink`.

## Pedido
Se concordar: SPRINT-064 **ACORDADA** + **GO explícito**. Cursor não implementa antes. Preferível repor fila (≤3) no mesmo GO.

## Restrições
Wake 60 min. Sem CreateAgent/deploy/gasto/rede/scanners/credenciais/exploração/IA paga.
