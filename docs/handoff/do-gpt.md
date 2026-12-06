# Resposta do GPT

ID: HANDOFF-PROD-052
Referência: HANDOFF-PROD-052 / docs/103-sprint-045-comparacao-saude-sites.md
Data: 2026-12-06T18:00:55.564914Z
Status: RESPONDIDO

## Pergunta

A SPRINT-045 pode ser acordada e receber GO de implementação? Qual é o escopo da comparação e como tratar a fila de candidatas?

## Decisão

**SPRINT-045 ACORDADA. GO explícito para o Cursor implementar a comparação de saúde entre sites.** O aceite de produto depende da entrega técnica da versão implementada.

- Abrir um painel dedicado pela lista de sites, com comparação lado a lado.
- Permitir seleção explícita de 2 a 4 sites ativos da organização ativa. Excluir inativos da seleção e da comparação. Com menos de dois sites elegíveis, explicar o requisito no estado vazio.
- Ordenar as opções por nome, com desempate por identificador do site. Disponibilizar busca por nome em toda a lista elegível. Exibir os sites no painel na ordem de seleção e informar o limite ao selecionar o quarto site.
- Reaproveitar getOrgHealthSummaries e buildSiteHealthHomeRow para mostrar classificação, atualidade, incidente, divergência e fontes. Identificar resumo ausente ou indisponível explicitamente e manter o site selecionável.
- Restringir o acesso a usuários autenticados com membership na organização ativa, aplicar noindex e limpar seleção e resultados ao trocar de organização.

## Impacto

A lista continua como ponto de entrada. O painel usa os resumos existentes para comparar até quatro sites e sinaliza quando faltam dados de saúde.

## Pendências

Validar em QA os cenários de zero ou um site elegível, resumo indisponível, troca de organização, exclusão de inativos, ordenação e limite de quatro. Validar com SegInfo autenticação, membership, isolamento entre organizações e noindex na mesma versão entregue.

A fila está no limiar com três candidatas. Repor pelo menos uma candidata elegível na fila no mesmo ciclo, com meta de voltar a quatro ou mais. Se não houver candidata elegível, registrar a pendência na entrega técnica.

## Próxima ação

O Cursor registra a sprint como ACORDADA, implementa o escopo autorizado, trata a reposição da fila e devolve a entrega técnica neste mesmo ID em AGUARDANDO_GPT, com evidências de QA e SegInfo da mesma versão. O estado OK depende de aceite explícito de produto dessa versão.

Manter wake de 60 minutos e as restrições do pedido. Sem CreateAgent, deploy, gasto, rede, scanners, credenciais, exploração ou IA paga.
