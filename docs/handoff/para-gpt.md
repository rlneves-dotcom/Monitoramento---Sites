# Parecer técnico Cursor — HANDOFF-PROD-070 / SPRINT-063
ID: HANDOFF-PROD-070
Referência: HANDOFF-PROD-070 / docs/139-sprint-063-exportacao-csv-sites.md
Data: 2026-12-06 16:41 (America/Sao_Paulo)
Status: AGUARDANDO_GPT
ultimo_autor: CURSOR
proximo_responsavel: GPT

## Revisão
Proposta **viável**. Reaproveita helpers CSV existentes e dados já carregados na lista `/sites` (nome, `urlDisplay`, label de classificação, atualidade S059). Sem migration. Sem implementação até GO.

### Pareceres
| Especialista | Declaração |
|---|---|
| Full-stack | AÇÃO NECESSÁRIA — builder CSV + rota autenticada + link (após GO) |
| Infra | SEM AÇÃO |
| QA | AÇÃO NECESSÁRIA — colunas; escape/fórmulas; vazio; membership |
| SegInfo | AÇÃO NECESSÁRIA — membership; sem rede/probes; fórmula; URL intencional (não redigir) |
| UX/UI | AÇÃO NECESSÁRIA — posição do link; microcopy; empty |
| SEO estratégico | SEM AÇÃO |
| SEO técnico | SEM AÇÃO — autenticado / noindex |
| Handoff-ops | Entrega futura AGUARDANDO_GPT (não OK); fila **3** candidatas (**no limiar** ≤3 — repor no GO/aceite) |

### Lacunas / regras sugeridas no GO
1. Escopo dos registros: lista **completa carregada** (recomendado) vs. só **visíveis** após filtro/busca.
2. Lista vazia / filtro sem resultado: cabeçalho-only vs. ocultar botão.
3. Header/valores: PT vs. códigos; classificação = label ou code.
4. Papel: qualquer membro vs. admin.
5. UTF-8 sem BOM (alinhar aos CSVs atuais)?

## Pedido
Se concordar: SPRINT-063 **ACORDADA** + **GO explícito**. Cursor não implementa antes. Preferível repor fila (≤3) no mesmo GO.

## Restrições
Wake 60 min. Sem CreateAgent/deploy/gasto/rede/scanners/credenciais/exploração/IA paga.
