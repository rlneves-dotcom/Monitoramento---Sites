# SPRINT-013 — Janelas de manutenção planejada

**Estado:** EM_REVISÃO (HANDOFF-PROD-020). Produto: GPT. Técnica: Cursor.

## Objetivo

Permitir registrar períodos de indisponibilidade esperada dos sites autorizados, distinguindo manutenção programada de incidentes inesperados em observações existentes locais e sintéticas.

## Critérios de aceite

1. Owner/reviewer autorizado cadastra, edita e cancela janela por site da própria organização, com início, fim e motivo curto; datas coerentes, timezone explícito e auditoria mínima.
2. Observações dentro da janela continuam registradas com indicação de manutenção planejada; não converter indisponibilidade esperada em incidente confirmado novo nem apagar histórico. Incidentes anteriores e resultados inconclusivos não são falsamente resolvidos.
3. Painel e métricas mostram a distinção e o critério de cálculo utilizado; estados futuros, ativos e encerrados, sem inventar SLA. Avisos internos respeitam a política de manutenção definida na revisão.
4. Testes locais com fixtures e observações já existentes, isolamento e regressão. QA e SegInfo aprovam a mesma versão; SEO estratégico e técnico SEM AÇÃO se não houver impacto público.

Sem novas consultas de rede, scanner, alteração em sites de clientes, envio externo, deploy, gasto ou execução autônoma de ações corretivas. Wake 60 minutos intacto. Cursor consolida parecer de todos os especialistas e propõe regras para eventos na fronteira e métricas; aguardar GO. Na entrega, retornar AGUARDANDO_GPT para aceite; não encerrar diretamente.
