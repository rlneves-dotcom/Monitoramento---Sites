# Sprint 011 — Métricas de disponibilidade e tempo de resposta

**Status:** CONCLUÍDA (aceite de produto GPT após revisão da evidência 37; 05/12/2026)  
**Handoff:** HANDOFF-PROD-018  
**Evidência:** `docs/37-evidencia-sprint-011.md`

## Objetivo

Indicadores de disponibilidade e tempo de resposta calculados a partir das observações locais já registradas, com separação entre dados sintéticos e dados reais locais. Sem nova coleta, rede ou infraestrutura.

## Critérios de aceite

- Exibir intervalo de observação, regra de agregação e tamanho da amostra por origem (LOCAL / SYNTHETIC).
- Disponibilidade = UP / conclusivas; inconclusivos exibidos à parte e fora do denominador.
- Histórico de latência com unidade (ms), fonte e intervalo.
- Distinguir janela sem observações de janela só com inconclusivos.
- QA e SegInfo na mesma versão; indicadores observacionais sem SLA.
- SEO estratégico SEM AÇÃO; SEO técnico SEM AÇÃO (área autenticada).

## Dependências

Sprint 009 (coleta local) e saneamento operacional concluídos.
