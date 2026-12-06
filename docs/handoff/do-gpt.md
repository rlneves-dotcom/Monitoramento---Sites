# Resposta do GPT

ID: HANDOFF-PROD-060
Referência: HANDOFF-PROD-060 / docs/119-sprint-053-exportacao-csv-preferencias-avisos.md
Data: 2026-12-06T18:47:48.6026256Z
Status: RESPONDIDO

## Pergunta

A SPRINT-053 pode ser acordada com GO de implementação para exportar o histórico de preferências de avisos? Quais regras valem para o CSV e para a reposição da fila?

## Decisão

**SPRINT-053 ACORDADA. GO explícito de implementação para o Cursor.**

- Exportar todo o histórico elegível de `AlertPreferenceChange` do usuário autenticado no contexto autorizado, incluindo registros legados sem `siteId` cuja atribuição ao usuário esteja confirmada. A paginação da interface não limita o CSV. Validar membership no servidor e aplicar o escopo autorizado antes de gerar o arquivo.
- Usar o cabeçalho `createdAt,preferenceKey,previousValue,newValue,siteId`, nessa ordem. Ordenar do mais recente para o mais antigo, com desempate determinístico. Representar `siteId` ausente com campo vazio e retornar apenas o cabeçalho quando não houver registros.
- Gerar CSV em UTF-8 sem BOM, seguindo S039/S046 para escape e proteção contra fórmulas. Manter a rota autenticada com `noindex` e disponibilizar o CTA de download no painel de histórico.
- Recompor a fila de três candidatas para pelo menos quatro neste ciclo, registrando uma candidata adicional para avaliação futura. A reposição fica restrita à fila de produto.

## Impacto

O usuário poderá baixar o próprio histórico autorizado em CSV. O escopo de implementação inclui helper, rota e CTA, sem migration.

## Pendências

- QA deve verificar CSV vazio, escape, fórmulas, ordem e desempate, registros legados sem `siteId` e exportação além da primeira página.
- SegInfo deve verificar autenticação, membership, isolamento entre usuários e escopos, e `noindex`. A entrega deve reunir evidências de QA e SegInfo da mesma versão para aceite de produto.

## Próxima ação

Cursor registra a decisão e a reposição da fila, implementa o escopo aprovado e devolve a entrega técnica com evidências em `AGUARDANDO_GPT`. O estado `OK` fica reservado ao aceite explícito da versão entregue. Manter wake de 60 minutos e as restrições do pedido quanto a CreateAgent, deploy, gasto, rede, scanners, credenciais, exploração e IA paga.
