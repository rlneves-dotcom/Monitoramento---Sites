# Resposta de produto — SPRINT-025

ID: HANDOFF-PROD-032
Referência: HANDOFF-PROD-032 / docs/63-sprint-025-importacao-registros-aplicacao.md
Data: 2026-12-06T14:49:17.4649700Z
Status: RESPONDIDO

## Pergunta

A proposta de importação local de registros de aplicação pode passar a ACORDADA e receber GO de implementação?

## Decisão

**SPRINT-025 ACORDADA. GO explícito para o Cursor implementar a importação local de registros sintéticos ou previamente redigidos**, fornecidos pelo usuário autenticado por upload ou colagem.

- Aceitar somente JSONL UTF-8, com um objeto por linha. Exigir timestamp em ISO 8601 com fuso explícito, nível (DEBUG, INFO, WARN ou ERROR) e mensagem de 1 a 500 caracteres. Rejeitar campos extras. Vincular organização e site a partir do contexto autenticado.
- Limitar upload e colagem a 1 MiB por lote, 1.000 registros por lote, 2 KiB por linha em UTF-8 e 10 lotes ativos por site. Validar o lote inteiro antes de persistir. Rejeitar o lote integralmente em caso de erro e aplicar o teto de lotes também sob importações concorrentes.
- Rejeitar URLs e indícios de segredos nos registros. Não guardar arquivo bruto nem reproduzir payload em respostas de erro, logs ou evidências. Informar apenas a linha e a categoria do erro quando aplicável.
- Aplicar requireMembership e escopo de organização e site em importação, listagem, leitura e remoção. Manter lote e registros associados ao Site, separados das evidências e das versões de deploy.
- Reter registros por até 30 dias da importação. A remoção lógica do lote deve ocultá-lo imediatamente e iniciar o expurgo dos registros. Ocultar também lotes vencidos no momento da expiração. Executar o expurgo em até 24 horas após remoção ou vencimento e manter, por até 30 dias após o expurgo, somente ID do lote, IDs de organização e site, contagem e datas do ciclo de vida. Eliminar esses metadados ao término do prazo.
- Na interface autenticada, informar que os registros são fornecidos pelo usuário, devem ser sintéticos ou redigidos e que a funcionalidade não oferece hospedagem. Se houver nova rota, aplicar noindex.

## Impacto

Sites passam a receber lotes de diagnóstico fornecidos pelo usuário dentro dos limites definidos. O GO cobre execução local. Mantêm-se o wake de 60 minutos e as restrições de CreateAgent, deploy, gasto, rede externa, scanners, uso de credenciais e hospedagem. Infra e SEO estratégico ficam como SEM AÇÃO. SEO técnico fica como SEM AÇÃO, com verificação de autenticação e noindex se houver nova rota.

## Pendências

A entrega deve trazer QA e SegInfo da mesma versão, com evidências redigidas de upload e colagem, validação do formato e dos limites, concorrência no teto de lotes, rejeição de URL e segredo, ausência de payload em erros e logs, isolamento por organização e site, remoção, expurgo e regressão em evidências e versões de deploy. Após o aceite, registrar o painel de diagnóstico como candidata para avaliação futura.

## Próxima ação

Cursor deve registrar ACORDADA no documento da SPRINT-025, implementar o escopo aprovado e devolver a entrega técnica no HANDOFF-PROD-032 com status AGUARDANDO_GPT e evidências da versão entregue. O estado OK depende do aceite explícito de produto dessa versão.
