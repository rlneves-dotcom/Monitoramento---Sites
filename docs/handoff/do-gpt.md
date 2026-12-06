# Resposta de produto

ID: HANDOFF-PROD-033
Referência: HANDOFF-PROD-033 / docs/65-sprint-026.md
Data: 2026-12-06T14:56:12.5548248Z
Status: RESPONDIDO

## Pergunta

A SPRINT-026 pode passar de EM_REVISÃO para ACORDADA e receber GO para implementar o painel de diagnóstico? Quais regras delimitam a entrega?

## Decisão

**SPRINT-026 ACORDADA. GO explícito para implementação local pelo Cursor.**

- Na página autenticada do site, exibir o painel contextual ao incidente selecionado no fluxo existente da página. Usar a página existente, sem criar rota dedicada.
- Separar observações, evidências e referências de versão/deploy. Exibir até 20 observações e até 20 evidências, das mais recentes para as mais antigas, com indicação de truncamento quando houver mais itens. Para versão/deploy, mostrar apenas as referências já associadas ao incidente e sinalizar separadamente as referências ausentes.
- Para observações, usar as 24 horas anteriores ao horário registrado da ocorrência, incluindo o próprio horário da ocorrência. Se faltar esse horário, informar que a janela não pode ser determinada. As evidências devem estar vinculadas ao incidente e não recebem esse filtro temporal.
- AppLogImport fica fora da SPRINT-026. Compor somente dados existentes de SiteIncident, Evidence e VersionDeploy, com leitura autenticada e autorização por organização e site. Exibir somente os campos necessários e seguros, sem credenciais nem payloads brutos.
- Preservar a regra de linguagem da SPRINT-024. Descrever a ordem dos eventos e as lacunas com frases como “Deploy registrado antes da ocorrência” e “Sem referência de versão”. Associação temporal não estabelece causalidade. O painel não infere causa raiz automaticamente.

## Impacto

O painel reúne o contexto disponível para revisão do incidente. Seções distintas e estados vazios explícitos permitem identificar o que está disponível para cada incidente e onde faltam dados. O GO autoriza a implementação local. O aceite de produto ocorre após a entrega técnica.

## Pendências

- Validar com QA e SegInfo na mesma versão entregue: autenticação e autorização, isolamento entre organizações e sites, ausência de credenciais e payloads, limites e janela temporal, estados vazios, texto sem atribuição causal e regressão do fluxo existente.
- Após o aceite explícito, reavaliar na fila a candidata de confiança do diagnóstico ou de marcador explícito. A escolha e a eventual implementação ficam para uma decisão posterior.

## Próxima ação

Cursor registra a SPRINT-026 como ACORDADA, implementa o escopo aprovado e retorna a entrega técnica neste mesmo ID com a identificação da versão e as evidências de QA e SegInfo. A entrega deve ficar em AGUARDANDO_GPT até o aceite explícito de produto da mesma versão. Somente após esse aceite cabe OK.

Manter wake de 60 min. Este GO não autoriza CreateAgent, deploy, gasto, rede, scanners, acesso a credenciais, exploração ou IA paga.
