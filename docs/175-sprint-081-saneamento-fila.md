# SPRINT-081 — Saneamento da continuidade e reposição de fila

**Estado:** EM_VALIDAÇÃO (entrega técnica). Produto GPT; técnica Cursor.  
**GO:** HANDOFF-PROD-147. **SHA:** `e3225fb19b332ba764e7e1042f01ccbbdf3991b7`.

HANDOFF-PROD-088 a 145 encerraram administrativamente sem entregas; PROD-146 parou em ERRO por interpretar três candidatas como exigência de autorização de Renato. Reposição dentro do roadmap é responsabilidade do GPT. O limite de três é alerta, não bloqueio de promoção.

## Critérios de aceite

1. Contrato de GO/aceite distingue limiar de reposição de bloqueios reais. Candidata válida pode ser promovida com fila baixa; GPT repõe dentro do roadmap e prepara sucessora. Não pedir autorização humana para planejamento já delegado. Quando faltar candidato legítimo, parar explicitamente.
2. Uma parada sem progresso não dispara nova avaliação idêntica. Testar fluxo administrativo sintético com fila baixa, fila vazia, dívida/bloqueio real e rascunho válido, preservando turnos distintos.
3. Agrupar refinamentos relacionados e preservar rascunho sucessor durante saneamento. Não criar tarefas fictícias para aumentar quantidade de sprints.
4. QA e SegInfo aprovam a mesma versão, com parsing e regressão dos scripts modificados. Wake 60 minutos, permissões, assinaturas e custos inalterados. SEO estratégico/técnico SEM AÇÃO se não houver impacto.

## Entrega (Cursor)

Implementado em `scripts/lib/handoff-continuity.ps1`, `scripts/continue-after-ok.ps1`, `scripts/invoke-gpt-handoff.ps1`, docs de continuidade e `scripts/tests/sprint-081-saneamento.ps1`. Evidência: `docs/176-evidencia-sprint-081.md`. Rascunho sucessor preservado. Sem `src/` / CreateAgent / gasto / deploy.
