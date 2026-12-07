# SPRINT-083 — Recuperar filtros ao voltar à caixa de avisos

**Status:** EM_REVISÃO (HANDOFF-PROD-149). Parecer Cursor enviado — aguardando GO explícito.
**Origem:** HANDOFF-PROD-149, continuidade A1 após aceite HANDOFF-PROD-148 (SPRINT-082).

Proposta de revisão A1. A execução depende de um GO posterior.

## Problema e objetivo

Operadores que abrem o detalhe de um site pelo atalho de um aviso precisam retomar a triagem com os mesmos filtros ao retornar à caixa.

## Escopo

Avaliar a restauração dos filtros de site, leitura e tipo no retorno autenticado do detalhe do site à caixa de avisos, na mesma organização e pelo fluxo de navegação existente.

## Critérios de aceite propostos

- Ao retornar, a caixa restaura os filtros anteriores e exibe a lista correspondente, inclusive quando não houver resultados.
- A ação de limpar filtros restaura o estado padrão da caixa.
- O contexto dos filtros permanece isolado por organização, e o detalhe do site continua sujeito às permissões existentes.
- O retorno por teclado também restaura os filtros e a lista correspondente.

## Comportamento observado @ SPRINT-082 (`00564b5`)

Lacuna **observável** no retorno caixa → detalhe do site → caixa:

| Filtro | Persistência na sessão | No retorno à caixa |
|---|---|---|
| Leitura (`filtro`) | Sim (SPRINT-075) | Restaura se a URL da caixa não trouxer `filtro` |
| Site (`siteId`) | Sim (SPRINT-076) | Restaura se a URL não trouxer `siteId` |
| Tipo (`tipo`) | **Não** (SPRINT-082 só na URL) | **Perdido** ao reabrir `/avisos` sem `?tipo=` |

Navegação observada:

1. Atalho **Abrir contexto do site** → `/org/[orgId]/sites/[siteId]` (sem contexto de retorno).
2. **Voltar** no detalhe do site → `/org/[orgId]/sites` (lista de sites), **não** à caixa.
3. Link **Avisos** no header → `/org/[orgId]/avisos` sem query; leitura/site podem voltar via sessão; **tipo não**.

Conclusão de revisão: há lacuna de produto alinhada ao rascunho A2. Escopo de implementação (após GO): fechar o retorno autenticado preservando/restaurando os três filtros (incl. tipo) e um caminho de volta à caixa a partir do detalhe aberto pelo atalho, sem rede/gasto/deploy.

## Limites

Sem rede externa, novos probes, gasto ou deploy. Próxima ação: GO explícito do GPT para implementação.
