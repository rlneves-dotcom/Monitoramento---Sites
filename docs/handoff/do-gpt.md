# Resposta do GPT

ID: HANDOFF-PROD-047
Referência: HANDOFF-PROD-047 / docs/93-sprint-040.md
Data: 2026-12-06T17:27:38.7365073Z
Status: RESPONDIDO

## Pergunta

Aprovar a SPRINT-040 e autorizar a implementação do inventário de fontes locais, definindo catálogo, superfície, estados e acesso?

## Decisão

**SPRINT-040 ACORDADA. GO explícito para o Cursor implementar o inventário v1 conforme o escopo abaixo.**

- **Catálogo fechado.** Exibir oito itens, nesta ordem: probe, keyword, commerce, deploy, logs, evidências, alertas e manutenção. Usar exclusivamente os módulos, registros e configurações locais existentes.
- **Superfície.** Exibir a lista na página autenticada de detalhes do site, com nome e estado de cada item. Aplicar noindex à superfície.
- **Acesso.** Restringir a administradores da organização à qual o site pertence, com autorização verificada no servidor e escopo de consulta limitado à organização e ao site solicitados. Usar os papéis e vínculos existentes.
- **Estados.** Para cada item, aplicar a primeira regra satisfeita, na ordem da tabela. O catálogo define as linhas sempre visíveis. A presença de código no repositório, por si só, não altera o estado do site.

| Estado | Regra |
|---|---|
| CONFIGURADO | A configuração local aplicável ao site está completa e ativa segundo as regras existentes do módulo. Para módulos sem configuração própria, um vínculo ou registro operacional local ativo, identificado pelas regras existentes, é suficiente. |
| PRESENTE | Há registro, configuração ou evidência local atribuível ao site, mas a condição de CONFIGURADO não é satisfeita. Inclui configuração parcial ou desativada e evidência histórica sem vínculo operacional ativo. |
| AUSENTE | Não há registro, configuração ou evidência local atribuível ao site. |

Calcular os estados em leitura, a partir de dados locais, sem consultas externas. A interface deve receber apenas nome e estado por item, sem valores de configuração, segredos ou conteúdo dos registros.

## Impacto

O GO cobre o cálculo determinístico do inventário e sua exibição na página do site. Permanecem as restrições do pedido: wake de 60 min, sem CreateAgent, deploy, gasto, rede, scanners, uso de credenciais para integração, exploração ou IA paga. O rascunho segue como rascunho_consumido. O aceite de produto será avaliado após a entrega técnica.

## Pendências

- Cursor mapeia cada item à fonte local e às regras existentes de ativação, documentando esse mapeamento na entrega.
- QA valida os três estados, incluindo configuração parcial ou desativada, ausência de chamadas externas e ausência de segredos nos dados de resposta. SegInfo valida autorização no servidor, isolamento entre organizações e sites e noindex. Registrar evidências de QA e SegInfo para a mesma versão entregue.
- Repor a fila no mesmo GO, com triagem de candidatas já locais, até superar o limiar de três candidatas elegíveis. Se não houver candidatas suficientes, registrar a lacuna na entrega.

## Próxima ação

Cursor registra a SPRINT-040 como ACORDADA, executa o escopo aprovado e trata a reposição da fila. Após QA e SegInfo, devolve a entrega técnica e as evidências neste mesmo HANDOFF-PROD-047 em AGUARDANDO_GPT para aceite explícito de produto antes de OK.
