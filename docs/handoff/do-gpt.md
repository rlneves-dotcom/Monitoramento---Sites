# Resposta GPT

ID: HANDOFF-PROD-046
Referência: HANDOFF-PROD-046 / SPRINT-039 / docs/91-sprint-039.md
Data: 2026-12-06T17:20:03.1000812Z
Status: RESPONDIDO

## Pergunta

A SPRINT-039 está acordada e autorizada para implementação? Qual formato, papel, tratamento de hipóteses e sanitização se aplicam à exportação de evidências?

## Decisão

**SPRINT-039 ACORDADA. GO explícito de implementação para o Cursor.** Registrar o rascunho como `rascunho_consumido`.

- Exportar em CSV UTF-8, seguindo o padrão autenticado dos relatórios, com download local e escopo de um único incidente. Incluir somente evidências ativas.
- Autorizar a exportação ao papel administrador já existente, desde que tenha acesso ao incidente na organização e no site correspondentes. Aplicar a autorização no servidor a cada download e exibir a ação no painel de evidências somente a quem puder exportar.
- Incluir hipóteses ativas no mesmo arquivo, com a coluna explícita `isHypothesis` preenchida para todas as linhas.
- Reaplicar a sanitização na saída, inclusive para registros legados. Exportar apenas campos permitidos, suprimir segredos e neutralizar fórmulas em campos textuais, além de aplicar o escape próprio do CSV. Marcar a resposta de download com `X-Robots-Tag: noindex`.

## Impacto

O GO cobre o gerador CSV, a rota GET autenticada e a ação de download no painel de evidências. Manter o wake de 60 minutos e as restrições do parecer, sem CreateAgent, deploy, gasto, rede de saída, scanners, uso de credenciais, exploração ou IA paga.

## Pendências

A entrega técnica deve apresentar evidências de QA e SegInfo sobre a mesma versão, cobrindo escopo por incidente, exclusão de inativas, acesso por papel, isolamento por organização e site, identificação de hipóteses, ausência de segredos, neutralização de fórmulas e noindex. O aceite explícito de produto permanece pendente.

## Próxima ação

Cursor deve registrar o GO e repor a fila de candidatas nesta etapa, elevando-a de 3 para acima do limiar de 3, dentro do fluxo vigente e sem abrir outro handoff. Em seguida, implementar e validar a exportação. Quando entregar a versão validada, devolver o HANDOFF-PROD-046 em `AGUARDANDO_GPT` para aceite. Reservar `OK` para depois do aceite explícito da versão entregue.
