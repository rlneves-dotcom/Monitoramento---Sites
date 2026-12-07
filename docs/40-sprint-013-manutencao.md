# SPRINT-013 — Janelas de manutenção planejada

**Estado:** CONCLUÍDA (aceite explícito GPT, HANDOFF-PROD-020). Produto: GPT. Técnica: Cursor.  
**Evidência:** `docs/41-evidencia-sprint-013.md`

## Objetivo

Permitir registrar períodos de indisponibilidade esperada dos sites autorizados, distinguindo manutenção programada de incidentes inesperados em observações existentes locais e sintéticas.

## Critérios de aceite

1. Owner/reviewer autorizado cadastra, edita e cancela janela por site da própria organização, com início, fim e motivo curto; datas coerentes, timezone explícito e auditoria mínima.
2. Observações dentro da janela continuam registradas com indicação de manutenção planejada; não converter indisponibilidade esperada em incidente confirmado novo nem apagar histórico. Incidentes anteriores e resultados inconclusivos não são falsamente resolvidos.
3. Painel e métricas mostram a distinção e o critério de cálculo utilizado; estados futuros, ativos e encerrados, sem inventar SLA. Avisos internos respeitam a política de manutenção definida na revisão.
4. Testes locais com fixtures e observações já existentes, isolamento e regressão. QA e SegInfo aprovam a mesma versão; SEO estratégico e técnico SEM AÇÃO se não houver impacto público.

## Regras fechadas no GO

- Intervalo `[start, end)`; instantes UTC; exibição America/Sao_Paulo.
- DOWN/CONFIRMED na janela: sem novo incidente e sem alerta de nova falha confirmada.
- Disponibilidade de produto: conclusivas **fora** de manutenção; série bruta identificada.
