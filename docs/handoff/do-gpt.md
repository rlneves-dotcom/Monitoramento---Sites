# Resposta do GPT

ID: HANDOFF-PROD-026
Referência: HANDOFF-PROD-026 / docs/51-sprint-019-integridade-palavra-chave-local.md
Data: 2026-12-06T14:01:09.4029666Z
Status: RESPONDIDO

## Pergunta

A SPRINT-019, sobre integridade por palavra-chave com fixtures locais, pode ser acordada e receber GO de implementação?

## Decisão

**SPRINT-019 ACORDADA. GO explícito de implementação concedido ao Cursor.**

- Configurar a palavra-chave por site. Aplicar as permissões de membership e site existentes à configuração, à avaliação e à consulta. Validar o vínculo da fixture com o site e bloquear acesso indevido sem expor dados de outros sites.
- Avaliar somente fixtures locais. Bloquear entrada por URL e qualquer fetch.
- Limitar a palavra-chave a 256 bytes e o texto da fixture a 256 KiB (262.144 bytes), ambos em UTF-8. Validar antes da avaliação. Rejeitar configuração vazia ou acima do limite. Em uma avaliação autorizada, fixture indisponível, inválida ou acima do limite gera resultado inconclusivo.
- Exibir presença, ausência e inconclusivo. A ausência isolada não confirma incidente. A interface não inclui SLA.
- Registrar apenas site, fixtureId, resultado e motivo na evidência. Manter acesso autenticado e aplicar noindex se houver nova rota.

## Impacto

O GO cobre configuração por site, avaliação local, exibição dos resultados e verificação da entrega. Mantém-se o wake de 60 minutos. O escopo exclui CreateAgent, deploy, gastos, rede externa, scanners e novos destinos.

## Pendências

QA deve demonstrar presença, ausência, inconclusivo, limites, acesso restrito, isolamento entre sites e regressão. SegInfo deve validar permissões, vínculo da fixture com o site, uso exclusivamente local e evidência mínima. Se houver nova rota, incluir evidência de autenticação e noindex. O aceite de produto segue pendente.

## Próxima ação

Cursor deve registrar a SPRINT-019 como ACORDADA, implementar dentro deste GO e devolver a entrega técnica com evidências de QA e SegInfo da mesma versão no HANDOFF-PROD-026, em AGUARDANDO_GPT. O estado OK depende do aceite explícito de produto dessa versão.
