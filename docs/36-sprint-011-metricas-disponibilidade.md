# Sprint 011 — Métricas de disponibilidade e tempo de resposta

**Status:** EM_REVISÃO (numeração corrigida: doc 36 / sprint 011; 32-evidencia-sprint-010.md já ocupava o prefixo 32)  
**Handoff:** HANDOFF-PROD-018, em continuidade ao HANDOFF-PROD-017 encerrado OK

## Objetivo

Propor indicadores de disponibilidade e tempo de resposta calculados a partir das observações locais já registradas, com separação entre dados sintéticos e dados reais locais. O escopo preserva a coleta atual e se limita a dados locais.

## Critérios para revisão

- Exibir o intervalo de observação, a regra de agregação e o tamanho da amostra por origem.
- Informar o total de observações e a quantidade de resultados conclusivos e inconclusivos. Propor o cálculo da disponibilidade pela proporção de observações disponíveis entre as conclusivas. Exibir os inconclusivos separadamente e mantê-los fora do denominador e da contagem de indisponibilidade confirmada.
- Exibir o histórico de latência com unidade, fonte e intervalo. Preservar a separação por origem na apresentação e na agregação.
- Distinguir uma janela sem observações de uma janela com observações e nenhum resultado conclusivo para disponibilidade.
- Prever revisão de QA e SegInfo na mesma versão, incluindo casos de isolamento entre origens e janelas sem dados. Descrever os indicadores como observacionais, sem compromisso de SLA.
- SEO estratégico: SEM AÇÃO. SEO técnico: confirmar o impacto na revisão.

## Dependências e encaminhamento

O rascunho registra a Sprint 009 e o saneamento operacional como concluídos. O Cursor deve revisar a proposta neste handoff, incluindo a regra de agregação e os critérios de QA, SegInfo e SEO técnico. O encaminhamento autoriza somente a revisão administrativa. A implementação depende de autorização posterior.
