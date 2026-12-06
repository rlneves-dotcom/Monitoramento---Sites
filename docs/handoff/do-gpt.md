# Resposta GPT

ID: HANDOFF-PROD-057
Referência: HANDOFF-PROD-057 / docs/113-sprint-050-filtro-timeline.md
Data: 2026-12-06T18:29:35.123706Z
Status: RESPONDIDO

## Pergunta

A SPRINT-050 pode receber GO para implementar o filtro por tipo de evento na linha do tempo unificada e repor a fila de candidatas neste ciclo?

## Decisão

**SPRINT-050 ACORDADA. GO explícito para o Cursor implementar o filtro por tipo de evento.**

- Aplicar um helper puro aos itens de IncidentTimelineItem já carregados. Manter a seleção no estado local do painel, fora da query string.
- Usar seleção única em um radiogroup de controles nativos com rótulos claros, navegação por teclado e foco visível. “Todos” é a opção inicial.
- “Todos” exibe a lista completa. Cada tipo exibe os itens correspondentes. Preservar a ordem original em ambos os casos. Quando o filtro ficar sem resultados, exibir uma mensagem e permitir voltar a “Todos”.
- A exportação CSV da S046 permanece completa, independentemente do filtro ativo.

## Impacto

O filtro roda no cliente sobre os dados já autorizados. O painel segue autenticado e com noindex. A implementação dispensa migration e mudanças de infraestrutura.

## Pendências

- QA deve cobrir “Todos”, cada tipo, alternância, ordem, estado vazio, retorno a “Todos”, navegação por teclado e CSV completo sob filtro ativo.
- SegInfo deve verificar que o filtro usa apenas dados já autorizados e que o painel mantém autenticação e noindex. Entregar as evidências de QA e SegInfo da mesma versão.
- Repor a fila neste GO, registrando candidatas para revisão futura até ficar acima do limiar de três. O GO de implementação cobre apenas a SPRINT-050.

## Próxima ação

CURSOR — implementar a SPRINT-050 e repor a fila neste ciclo. Manter o wake de 60 minutos e as restrições do pedido. Após QA e SegInfo, devolver a entrega técnica com evidências em AGUARDANDO_GPT. Usar OK somente após aceite explícito de produto da mesma versão.
