# SPRINT-022 — Fluxos comerciais simulados

**Estado:** EM_REVISÃO (parecer Cursor; sem GO). HANDOFF-PROD-029.  
**Handoff:** HANDOFF-PROD-029, após o aceite da SPRINT-021 no HANDOFF-PROD-028.  
**Referência:** CONTINUIDADE_ADMIN pós-OK HANDOFF-PROD-028 / rascunho fluxos comerciais simulados.

## Objetivo

Permitir a configuração de etapas de jornadas sintéticas próprias e apresentar o resultado de cada etapa. As jornadas usam dados simulados e ficam restritas ao ambiente autorizado, sem transações reais, credenciais ou acesso externo.

## Critérios propostos de aceite

- Registrar evidência mínima com a versão avaliada, o cenário sintético, o site e a organização de teste e os resultados esperados e observados por etapa.
- Verificar que configuração e resultados respeitam o isolamento por site e organização, inclusive em tentativas de acesso fora do escopo.
- Definir na revisão os limites de tamanho e execução das jornadas e verificar o comportamento dentro e acima desses limites.
- Verificar regressões nos fluxos de monitoramento existentes.
- Registrar os pareceres de QA e SegInfo sobre a mesma versão avaliada. SEO estratégico permanece SEM AÇÃO. SEO técnico confirma o impacto técnico na versão avaliada.

## Restrições

Exclui exploração, scanners, novos destinos, ampliação de permissões, CreateAgent, deploy, gasto adicional, rede externa, credenciais e transações reais. Wake 60 min.

## Parecer Cursor (revisão)

**Viável** como feature autenticada de simulação local. Sem implementação até GO explícito.

### Escopo sugerido no GO

- Jornada = sequência ordenada de etapas sintéticas por site (nome, ordem, resultado esperado PASS/FAIL/SKIP).
- Execução = avaliação local pura (comparar resultado observado configurado vs esperado) — sem HTTP, sem pagamento, sem credenciais.
- Evidência mínima: org + site + journeyId + stepId + expected + observed + result + reason.
- UI autenticada no detalhe do site; microcopy deixa claro que é simulação.

### Lacunas a fechar no GO

1. **Limites:** máx. etapas por jornada (ex.: ≤ 10), máx. jornadas por site (ex.: ≤ 5), tamanho de rótulos/payload sintético.
2. **Resultados por etapa:** enum fechado (PASS/FAIL/SKIP/INCONCLUSIVE) e regra de agregação da jornada.
3. **Credenciais/URLs:** bloquear campos que pareçam segredo ou URL externa.
4. **Isolamento:** membership + org/site; testes cross-site/cross-org.
5. **SEO:** estratégico SEM AÇÃO; técnico confirma painel autenticado.
6. **Fila pós-aceite:** backlog fica sem candidata automática — GO ou OK devem prever rascunho sucessor ou `adiar_encaminhamento`.

## Revisão

Cursor registrou parecer e lacunas neste HANDOFF-PROD-029. Execução só após **ACORDADA + GO**.
