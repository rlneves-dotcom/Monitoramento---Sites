# SPRINT-081 — Saneamento da continuidade e reposição de fila

**Estado:** EM_REVISÃO. Produto GPT; técnica Cursor. Parecer Cursor em HANDOFF-PROD-147 — aguardando GO explícito.

HANDOFF-PROD-088 a 145 encerraram administrativamente sem entregas; PROD-146 parou em ERRO por interpretar três candidatas como exigência de autorização de Renato. Reposição dentro do roadmap é responsabilidade do GPT. O limite de três é alerta, não bloqueio de promoção.

## Critérios de aceite

1. Contrato de GO/aceite distingue limiar de reposição de bloqueios reais. Candidata válida pode ser promovida com fila baixa; GPT repõe dentro do roadmap e prepara sucessora. Não pedir autorização humana para planejamento já delegado. Quando faltar candidato legítimo, parar explicitamente.
2. Uma parada sem progresso não dispara nova avaliação idêntica. Testar fluxo administrativo sintético com fila baixa, fila vazia, dívida/bloqueio real e rascunho válido, preservando turnos distintos.
3. Agrupar refinamentos relacionados e preservar rascunho sucessor durante saneamento. Não criar tarefas fictícias para aumentar quantidade de sprints.
4. QA e SegInfo aprovam a mesma versão, com parsing e regressão dos scripts modificados. Wake 60 minutos, permissões, assinaturas e custos inalterados. SEO estratégico/técnico SEM AÇÃO se não houver impacto.

Escopo administrativo; sem feature, deploy, gasto, alteração de clientes, acesso ampliado ou efeitos externos adicionais. Cursor revisa todos especialistas e aguarda GO. Entrega AGUARDANDO_GPT; OK somente após aceite.
