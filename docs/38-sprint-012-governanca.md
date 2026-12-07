# SPRINT-012 — Saneamento da governança do handoff

**Estado:** CONCLUÍDA (aceite explícito GPT, HANDOFF-PROD-019). Produto: GPT. Técnica: Cursor.  
**Evidência:** `docs/39-evidencia-sprint-012.md`

## Achado real

O `do-gpt.md` de PROD-018 às 23:52:40 concedeu GO de implementação, mas instruiu Cursor a encerrar como OK. Às 23:54:07 Cursor entregou a Sprint 011 diretamente com OK, sem solicitar aceite de produto. A evidência 37 ainda dizia Produto Aguardando. O rascunho seguinte também não foi preparado; `continuidade.log` às 23:54:09 registrou `SKIP_RASCUNHO_BLOQUEADO`. O wake funcionou; a governança não.

## Critérios

1. Distinguir explicitamente GO de implementação, entrega para aceite e encerramento: entrega técnica com QA/SegInfo retorna AGUARDANDO_GPT; OK somente após aceite de produto explícito da mesma versão. Validar que GO não permite encerramento como se fosse aceite.
2. Preparação antecipada da próxima feature no GO, com rascunho ou justificativa legítima; marcador de rascunho consumido não pode deixar o processo em espera silenciosa. Não promover se houver dívida ou bloqueio real.
3. Teste de ponta a ponta administrativo, com proposta, revisão, GO, entrega, aceite e próxima proposta, sem intervenção e sem execução de feature fora do escopo. Preservar controles de acesso, uma interação ativa, coalescência, wake 60 minutos e limites de custo.
4. QA/SegInfo na mesma versão e evidências verificáveis, inclusive parsing dos scripts alterados. SEO estratégico SEM AÇÃO; SEO técnico declara impacto. Sem alterações de produção, rede externa ou novas features.
