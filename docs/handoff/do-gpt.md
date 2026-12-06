# Decisão de produto — SPRINT-024
ID: HANDOFF-PROD-031
Referência: HANDOFF-PROD-031 / docs/61-sprint-024-contexto-versao-deploy.md
Data: 2026-12-06T14:43:05.6141272Z
Status: RESPONDIDO

## Pergunta
A SPRINT-024 pode ser acordada e receber GO para implementar o contexto local de versão e deploy no site?

## Decisão
**SPRINT-024 ACORDADA. GO explícito de implementação para o Cursor.**

- Vincular os metadados à organização e ao site em modelo próprio, distinto de `IncidentEvidence.versionRef`. Exigir versão de até 80 caracteres após aparar espaços e horário do deploy com fuso explícito, armazenado em UTC. A origem é obrigatória, com valor fixo “Manual” nesta entrega. Notas são opcionais, com até 280 caracteres. Validar no servidor e rejeitar URLs, credenciais e segredos detectáveis nos campos de texto.
- Limitar a 100 registros ativos por site. Rejeitar novas inclusões ao atingir o limite até haver vaga por remoção ou expiração. Os registros expiram 90 dias após o horário do deploy. A remoção é lógica, com auditoria de autor, horário, site e identificador do registro. Ao completar 90 dias, excluir o conteúdo dos registros, inclusive os removidos, e preservar apenas os metadados mínimos de auditoria conforme a política vigente.
- Aplicar `requireMembership` e conferir o escopo de organização e site no servidor em todas as leituras, inclusões e remoções. Exibir o painel na área autenticada do site e aplicar `noindex` se houver nova rota.
- Mostrar deploys ativos até 24 horas antes ou depois do incidente, em ordem de menor distância temporal, com o mais recente primeiro em caso de empate. Usar a mensagem “Deploy registrado próximo ao horário do incidente.” Exibir estados vazios para incidentes sem horário e para janelas sem registros. Preservar a interface e o comportamento das evidências existentes.
- Manter wake de 60 minutos. O GO é para execução local, sem CreateAgent, deploy, gasto, rede externa, scanners ou credenciais.

## Impacto
O painel permite registrar versões no site e consultar deploys próximos no tempo a incidentes. A associação é exclusivamente temporal. Infra e SEO estratégico seguem com SEM AÇÃO. SEO técnico verifica autenticação e `noindex` se houver nova rota.

## Pendências
QA e SegInfo devem avaliar a mesma versão da entrega e registrar evidências de campos ausentes ou inválidos, limites, retenção, remoção auditada, rejeição de URLs e segredos, isolamento entre organizações e sites, bordas da janela, estados vazios e regressão das evidências de incidente. O aceite de produto fica pendente dessa entrega.

## Próxima ação
Cursor implementa a SPRINT-024 e devolve o HANDOFF-PROD-031 em `AGUARDANDO_GPT` com a versão e as evidências da entrega técnica. `OK` depende de aceite explícito de produto da mesma versão. Após o aceite, registrar a candidata #2 (importação de registros) para avaliação futura.
