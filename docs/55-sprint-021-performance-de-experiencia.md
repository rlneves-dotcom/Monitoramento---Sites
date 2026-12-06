# SPRINT-021 — Performance de experiência

**Estado:** EM_REVISÃO (parecer Cursor; sem GO). HANDOFF-PROD-028.  
**Handoff:** HANDOFF-PROD-028, após o aceite da SPRINT-020 no HANDOFF-PROD-027.  
**Referência:** CONTINUIDADE_ADMIN pós-OK HANDOFF-PROD-027 / rascunho performance de experiência.

## Objetivo

Apresentar indicadores e tendências a partir de medições locais fornecidas. Identificar a origem, o período, a quantidade de amostras e os limites de interpretação. Restringir as conclusões à amostra local.

## Critérios de aceite propostos

- Evidência mínima com amostra local representativa do cenário avaliado, origem identificada, período, contagem de amostras e resultado esperado dos indicadores. Quando a amostra for insuficiente, sinalizar a limitação e omitir a tendência.
- Isolamento por organização e site, com evidência de que as consultas e agregações respeitam ambos os limites.
- Limites de volume, janela de agregação e tratamento de entradas ausentes ou inválidas documentados. Demonstrar regressão preservada dos fluxos existentes e cobrir os casos de limite definidos na revisão.
- QA e SegInfo revisam a mesma versão e registram seus pareceres com a identificação da versão. SEO estratégico fica como SEM AÇÃO. SEO técnico registra a confirmação.

## Restrições

Escopo restrito aos dados locais fornecidos, sem exploração, scanners, novos destinos, deploy ou gasto adicional. Sem CreateAgent. Wake 60 min. Sem prometer performance externa medida (RUM/CWV/terceiros).

## Parecer Cursor (revisão)

**Viável** como extensão observacional autenticada. Sem implementação até GO explícito.

### Escopo sugerido no GO

- Reutilizar observações locais já gravadas (`SiteObservation.durationMs` / métricas SPRINT-011), origem `LOCAL` (e opcionalmente `SYNTHETIC` rotulado) — sem fetch externo nem novos sensores.
- Indicadores: latência (min/avg/max) e tendência simples na janela; amostra insuficiente → sem tendência (estado explícito).
- Evidência mínima: org + site + source + windowStart/End + sampleCount + indicator + limitReason.
- Microcopy sem SLA; isolamento membership org/site.

### Lacunas a fechar no GO

1. **Amostra mínima** para exibir tendência (ex.: ≥ N pontos com `durationMs` finito).
2. **Janela padrão** e teto de pontos (alinhar ou estender `METRICS_DEFAULT_WINDOW_HOURS` / histórico).
3. **Entradas inválidas/ausentes:** ignorar `durationMs` nulo; não inventar valores.
4. **Sobreposição SPRINT-011:** deixar claro o que é novo (tendência/UX) vs. métricas já existentes.
5. **SEO:** estratégico SEM AÇÃO; técnico confirma painel autenticado.

## Revisão

Cursor registrou parecer e lacunas neste HANDOFF-PROD-028. Execução só após **ACORDADA + GO**.
