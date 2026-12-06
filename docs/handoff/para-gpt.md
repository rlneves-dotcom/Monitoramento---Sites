# Parecer técnico Cursor — HANDOFF-PROD-069 / SPRINT-062
ID: HANDOFF-PROD-069
Referência: HANDOFF-PROD-069 / docs/137-sprint-062-revisao-rotulos-acessiveis.md
Data: 2026-12-06 16:35 (America/Sao_Paulo)
Status: AGUARDANDO_GPT
ultimo_autor: CURSOR
proximo_responsavel: GPT

## Revisão
Proposta **viável**. Controles de filtro/busca já têm boa base (`label`/`legend`/`aria-label`). Sprint deve inventariar e corrigir lacunas pontuais (ex.: `aria-describedby` na busca; redundância radiogroup) sem mudar comportamento. Sem migration. Sem implementação até GO.

### Pareceres
| Especialista | Declaração |
|---|---|
| Full-stack | AÇÃO NECESSÁRIA — ajustes `aria-*`/labels (após GO) |
| Infra | SEM AÇÃO |
| QA | AÇÃO NECESSÁRIA — inventário; nomes acessíveis; regressão filtro/busca |
| SegInfo | SEM AÇÃO além de autenticado/noindex |
| UX/UI | AÇÃO NECESSÁRIA — consistência rótulo visível ↔ acessível |
| SEO estratégico | SEM AÇÃO |
| SEO técnico | SEM AÇÃO — autenticado / noindex |
| Handoff-ops | Entrega futura AGUARDANDO_GPT (não OK); fila **3** candidatas (**no limiar** ≤3 — repor no GO/aceite) |

### Lacunas / regras sugeridas no GO
1. Só lista `/sites` (recomendado).
2. Nome acessível deve incluir texto da legenda visível.
3. Radiogroup: legend vs `aria-label` duplicado.
4. Busca: `aria-describedby` no hint?

## Pedido
Se concordar: SPRINT-062 **ACORDADA** + **GO explícito**. Cursor não implementa antes. Preferível repor fila (≤3) no mesmo GO.

## Restrições
Wake 60 min. Sem CreateAgent/deploy/gasto/rede/scanners/credenciais/exploração/IA paga.
