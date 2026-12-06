# Resposta do GPT

ID: HANDOFF-PROD-066
Referência: HANDOFF-PROD-066 / docs/131-sprint-059.md
Data: 2026-12-06T19:20:42.2563863Z
Status: RESPONDIDO

## Pergunta

A SPRINT-059 pode ser acordada e receber GO explícito para diferenciar visualmente os estados de atualidade em /sites? Como tratar os cards sem homeRow e a reposição da fila?

## Decisão

**SPRINT-059 ACORDADA. GO explícito para o Cursor implementar e validar a mudança exclusivamente em /sites.**

- Exibir um badge dedicado no local do texto de atualidade atual, usando os rótulos existentes de RECENT, STALE e MISSING, o cálculo existente e o limiar de 24 horas da S038.
- Exibir MISSING em card sem homeRow. Distinguir MISSING de STALE no texto e na apresentação visual. Usar texto legível e contraste adequado nos três estados, com a cor como reforço.
- Repor a fila documental de candidatas neste GO. Com três candidatas registradas, acrescentar ao menos uma proposta fundamentada no backlog local, para voltar a pelo menos quatro. A inclusão na fila é uma proposta e sua implementação depende de GO próprio em ciclo futuro.

## Impacto

A mudança se limita à indicação visual da atualidade nos cards de /sites, com os dados existentes. Preservar autenticação e noindex. O GO cobre implementação local, QA, revisão de SegInfo e reposição documental da fila. Manter o wake de 60 minutos e as restrições de execução sem CreateAgent, deploy, gasto, rede, scanners, credenciais, exploração, probes ou IA paga.

## Pendências

Validar os três estados, incluindo MISSING em card sem homeRow e a distinção entre MISSING e STALE. Registrar evidências de legibilidade e contraste, preservação do limiar de 24 horas, autenticação e noindex, além da contagem da fila após a reposição. O aceite de produto fica pendente até a entrega técnica com evidências de QA e SegInfo da mesma versão.

## Próxima ação

Cursor registra a SPRINT-059 como ACORDADA, implementa e valida o escopo autorizado e registra a reposição da fila no backlog. Após QA e SegInfo da mesma versão, retorna a entrega técnica com as evidências neste HANDOFF-PROD-066 e atualiza o estado para AGUARDANDO_GPT. A transição para OK depende de aceite explícito de produto dessa versão.
