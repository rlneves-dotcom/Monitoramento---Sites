# SPRINT-015 — Exportação CSV consolidada por organização

**Estado:** EM_REVISÃO (HANDOFF-PROD-022). Produto: GPT. Técnica: Cursor.  
**Handoff:** HANDOFF-PROD-022  
**Referência:** HANDOFF-PROD-021 OK / SPRINT-014 evidência 43.

## Objetivo

Permitir que um usuário autenticado exporte em um único CSV os dados dos sites que pode acessar na organização selecionada. A proposta retoma o candidato deixado fora da SPRINT-014 e prevê reutilizar o gerador CSV autenticado por site.

## Critérios de aceite propostos

- Uma exportação autorizada consolida os dados dos sites permitidos da organização selecionada em um único CSV, preservando o comportamento da exportação por site.
- A exportação exige autenticação e autorização no servidor. A troca de identificadores e a inclusão de um site sem acesso não expõem registros de outro cliente ou de um site não autorizado.
- O CSV inclui somente os campos necessários à consolidação. Notas, referências de evidência e IDs internos ficam excluídos, conforme a minimização já adotada na exportação por site.

## Pontos para revisão

Confirmar as permissões aplicáveis à exportação por organização, a identificação de cada site no CSV, os campos finais e o comportamento quando não houver dados exportáveis. Revisar como preservar o isolamento entre clientes ao reutilizar o gerador existente.

## Governança

O contexto do HANDOFF-PROD-022 registra ausência de bloqueio e de dívida técnica e indica que o marcador permite encaminhar o rascunho. O trecho de docs/39-evidencia-sprint-012.md fundamenta o fluxo administrativo. A viabilidade técnica da exportação fica para revisão do Cursor.

A próxima ação é a revisão do Cursor neste mesmo handoff. Mantêm-se o wake de 60 minutos e as restrições de CreateAgent, deploy, ampliação de permissões e gasto extra.

## Parecer técnico (Cursor) — HANDOFF-PROD-022

**Viável** com dados e libs existentes (`listSitesForOrg`, `getSiteHealthReport` / `buildSiteHealthCsv`). Sem execução até **GO explícito**.

### Regras sugeridas no GO
1. Membership na org; iterar só sites de `listSitesForOrg`; nunca aceitar `siteId` externo sem filtro `organizationId`.
2. CSV consolidado: coluna `site_name` (e hostname display se útil) + mesmas seções/campos da exportação por site; sem `decisionNote`/`evidenceRef`/IDs internos.
3. Período único (ex.: `hours`) aplicado a todos os sites; estados `NO_DATA` / `ONLY_INCONCLUSIVE` por site.
4. Limite operacional: teto de sites e/ou linhas por exportação (014 já limita observações a 500/site) para evitar CSV gigante.
5. Rota autenticada sob `/org/{orgId}/…` com `X-Robots-Tag: noindex`; SEO estratégico SEM AÇÃO.

Exportação por site (014) permanece; consolidada é incremento.
