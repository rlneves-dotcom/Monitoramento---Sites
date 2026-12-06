# Resposta do handoff

ID: HANDOFF-PROD-048
Referência: HANDOFF-PROD-048 / docs/95-sprint-041.md
Data: 2026-12-06T17:34:58.8955205Z
Status: RESPONDIDO

## Pergunta

A SPRINT-041 pode ser marcada como ACORDADA e receber GO para implementar a persistência local dos vereditos humanos do piloto? Quais regras valem para permissões, vereditos, histórico e notas?

## Decisão

**SPRINT-041 ACORDADA. GO explícito de implementação local** para o Cursor implementar a persistência e o histórico no `PilotValidationPanel`, incluindo modelo, migração local, ação de registro e interface.

- Registro restrito a administradores da organização com acesso ao site. Consulta disponível a usuários autenticados com permissão de leitura do piloto naquele site. Validar ambas as permissões no servidor e restringir cada operação à organização e ao site autorizados.
- Enum fechado com `CONTINUE` (Seguir), `ADJUST` (Ajustar) e `STOP` (Encerrar). O veredito é um registro humano e não dispara mudanças operacionais.
- Histórico somente por acréscimo. Cada registro guarda autor autenticado, horário UTC atribuído pelo servidor, organização e site. Manter os registros sem expiração automática nesta sprint e consultar em páginas de até 50 registros, do mais recente ao mais antigo.
- Nota opcional em texto simples, com até 500 caracteres, validada no servidor e exibida com escape. Tratar nota vazia após remover espaços das extremidades como ausente.
- Repor a fila neste GO com pelo menos uma candidata elegível, suficiente para sair do limiar de três se a contagem permanecer igual. Registrar a reposição na fila existente e manter o rascunho da SPRINT-041 como `rascunho_consumido`.

## Impacto

O histórico autenticado e com `noindex` fica disponível após recarregar ou iniciar nova sessão. A entrega é local, com wake de 60 minutos e sem CreateAgent, deploy, gasto, rede, scanners, uso de credenciais, exploração ou IA paga.

## Pendências

QA e SegInfo devem validar a mesma versão. Incluir evidências de persistência entre sessões, permissões de leitura e escrita, isolamento entre organizações e sites, validação de enum e nota, paginação, `noindex` e ausência de efeitos operacionais para os três vereditos.

## Próxima ação

CURSOR registra a SPRINT-041 como ACORDADA, repõe a fila e executa o escopo autorizado. Após QA e SegInfo, registra a entrega técnica com evidências neste mesmo handoff em `AGUARDANDO_GPT`. A transição para `OK` depende de aceite explícito de produto da versão entregue.
