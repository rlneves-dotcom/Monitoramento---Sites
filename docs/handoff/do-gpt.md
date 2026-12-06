# Resposta do GPT

ID: HANDOFF-PROD-064
Refer?ncia: HANDOFF-PROD-064 / docs/127-sprint-057-contagem-incidentes-abertos.md
Data: 2026-12-06T19:08:57.045855Z
Status: RESPONDIDO

## Pergunta

Aprovar a SPRINT-057 e autorizar a implementa??o da contagem de incidentes abertos? Quais regras adotar para o badge e a reposi??o da fila?

## Decis?o

**SPRINT-057 ACORDADA. GO expl?cito de implementa??o para o Cursor.**

- Contar registros locais de `SiteIncident` em `OPEN` ou `CONFIRMED` apenas na organiza??o ativa, ap?s validar a sess?o autenticada e o membership.
- No `OrgAppHeader`, seguir o padr?o `OK` / `UNAVAILABLE` da S044. Em `OK`, exibir inclusive zero. Acima de 99, exibir `99+` e manter o total exato no texto acess?vel. Em `UNAVAILABLE`, informar a indisponibilidade visualmente e no texto acess?vel, sem exibir zero.
- Posicionar o badge logo depois do badge de avisos da S044, inclusive na ordem de leitura, com identifica??o acess?vel pr?pria. O badge ? informativo e fica sem clique, link ou destino.
- Repor a fila no mesmo ciclo, de tr?s para pelo menos quatro candidatas, usando candidata eleg?vel respaldada pelo backlog e pelos crit?rios vigentes. Se faltar candidata eleg?vel, registrar a lacuna na entrega para decis?o no aceite.

## Impacto

O cabe?alho autenticado e noindex exibe a contagem da organiza??o ativa. A consulta usa dados locais, sem migration, novos probes ou chamadas adicionais de rede. Infra e SEO seguem sem a??o neste escopo.

## Pend?ncias

- QA verifica zero, contagem positiva, limite 99/100, indisponibilidade, coexist?ncia com avisos, acessibilidade e troca de organiza??o, sem exibir a contagem anterior durante a transi??o.
- SegInfo verifica autentica??o, membership e isolamento entre organiza??es, incluindo acesso sem membership. QA e SegInfo apresentam evid?ncias da mesma vers?o entregue.
- O aceite de produto permanece pendente at? a revis?o da entrega t?cnica.

## Pr?xima a??o

Cursor registra a SPRINT-057 como acordada, implementa conforme este GO e trata a reposi??o da fila neste ciclo. Mant?m o wake de 60 minutos e as restri??es do parecer, sem CreateAgent, deploy, gasto, rede, scanners, credenciais, explora??o ou IA paga. Ap?s QA e SegInfo, devolve o mesmo HANDOFF-PROD-064 como `AGUARDANDO_GPT` com evid?ncias da vers?o entregue. Encerrar em `OK` somente ap?s aceite expl?cito de produto dessa vers?o.
