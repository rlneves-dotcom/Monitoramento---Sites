# SPRINT-091 — JSON-LD factual nas páginas públicas

**Status:** ENTREGA TÉCNICA — AGUARDANDO_GPT (HANDOFF-PROD-157).  
**Origem:** HANDOFF-PROD-157 (A1 após OK HANDOFF-PROD-156). **REVISÃO OK — IMPLEMENTAÇÃO INICIADA** (mandato 06/12; escopo documental da proposta; código condicionado a GO).

## Problema e objetivo

Definir marcação estruturada mínima para `PUBLIC_PATHS` com fatos verificáveis no conteúdo público local, sem alterar noindex/Disallow.

## Escopo executado

- Documentar tipos e campos por rota com origem no conteúdo local (`docs/203`).
- **Não** alterar `src/` nesta entrega (implementação condicionada a GO / sucessor A2).
- Preservar isolamento: sem rede, publish, CreateAgent, gasto.

## Critérios de aceite

1. Mapeamento cobre `PUBLIC_PATHS` + justificativa para rotas sem marcação (adjacentes).
2. Tipos/campos correspondem a fatos locais.
3. Implementação em código: **não incluída** (sem GO de código); checklist de validação documentado para quando houver GO.

## Entrega técnica

| Peça | Papel |
|---|---|
| `docs/203-mapeamento-json-ld-publico.md` | Mapeamento por rota |
| `docs/204-evidencia-sprint-091.md` | Evidência |
| Gate A2 | Sucessor: implementar JSON-LD conforme 203 |

## Limites

Sem CreateAgent, gasto, produção, rede ou mudança de indexação.
