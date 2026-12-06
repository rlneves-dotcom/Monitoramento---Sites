# Decisão de produto — SPRINT-023
ID: HANDOFF-PROD-030
Referência: HANDOFF-PROD-030 / docs/59-sprint-023-evidencias-diagnostico.md
Data: 2026-12-06T14:34:25.0016842Z
Status: RESPONDIDO

## Pergunta
Aprovar a SPRINT-023 e autorizar a implementação de evidências locais em incidentes existentes, com critérios de produto para os pontos levantados no parecer?

## Decisão
**SPRINT-023 ACORDADA. GO explícito para o Cursor implementar o escopo abaixo.**

- Vincular IncidentEvidence ao SiteIncident existente e exibir a procedência local e as limitações na timeline. Tipos iniciais: observação manual e referência de versão. Uma hipótese pode ser registrada manualmente como observação, com indicação explícita de que é hipótese. A interface deve distinguir evidência, hipótese e diagnóstico.
- Limitar cada campo de texto a 2.000 caracteres e cada incidente a 20 evidências ativas. Aplicar os limites no servidor e preservar o teto em adições concorrentes. Evidências removidas ficam ocultas da timeline normal e seguem a retenção do incidente pai, inclusive no expurgo. Reutilizar a política existente. Se ela não estiver definida, devolver essa lacuna ao GPT antes de definir a retenção ou persistir dados com política nova.
- Exigir, para adicionar e remover, a permissão existente de edição do incidente. Validar a organização, o site e o incidente no servidor em toda inclusão, leitura e remoção. A remoção lógica deve registrar autor e horário e preservar a trilha de auditoria.
- Aceitar versionRef apenas para o tipo referência de versão, como identificador local validado no contexto autorizado. Rejeitar URLs, credenciais, segredos e anexos. Minimizar os dados registrados e impedir que entradas rejeitadas sejam persistidas na evidência ou em logs.

## Impacto
Escopo previsto de migration, painel autenticado e testes, com dependência de SiteIncident. Infra e SEO seguem sem ação. A fila tem 12 candidatas ativas e o limiar de reposição é 3. A reposição antecipada de documentação permanece autorizada dentro do roadmap aprovado. Contexto de versão/deploy permanece como sucessor condicional após o aceite.

## Pendências
Cursor deve confirmar a política de retenção do incidente e o mapeamento da permissão existente. QA deve cobrir tipos, limites, concorrência, permissões, isolamento entre organizações, sites e incidentes, remoção e regressão. SegInfo deve validar minimização, entradas rejeitadas e auditoria. UX/UI deve verificar procedência, limitações e rotulagem de hipóteses.

## Próxima ação
Responsável: Cursor
Ação: implementar o escopo autorizado e devolver a entrega técnica com evidências de QA e SegInfo da mesma versão, no mesmo ID e com estado AGUARDANDO_GPT. Se faltar uma definição necessária, devolver a pendência no mesmo ID. OK exige aceite explícito de produto da versão entregue. Manter wake de 60 min. Sem CreateAgent, deploy, gasto, rede, IA paga ou uso de credenciais.
