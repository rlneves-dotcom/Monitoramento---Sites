# SPRINT-083 — Recuperar filtros ao voltar à caixa de avisos

**Status:** EM_IMPLEMENTAÇÃO (HANDOFF-PROD-149). **REVISÃO OK — IMPLEMENTAÇÃO INICIADA** (GO concedido).
**Origem:** HANDOFF-PROD-149, continuidade A1 após aceite HANDOFF-PROD-148 (SPRINT-082).

## Problema e objetivo

Operadores que abrem o detalhe de um site pelo atalho de um aviso precisam retomar a triagem com os mesmos filtros ao retornar à caixa.

## Escopo

Restauração dos filtros de site, leitura e tipo no retorno autenticado do detalhe do site à caixa de avisos, na mesma organização e pelo fluxo de navegação existente (inclui cabeçalho Avisos).

## Critérios de aceite

- Ao retornar, a caixa restaura os filtros anteriores e exibe a lista correspondente, inclusive quando não houver resultados.
- A ação de limpar filtros restaura o estado padrão da caixa.
- O contexto dos filtros permanece isolado por organização, e o detalhe do site continua sujeito às permissões existentes.
- O retorno por teclado também restaura os filtros e a lista correspondente.

## Comportamento observado @ SPRINT-082 (`00564b5`)

Lacuna confirmada: tipo sem sessão; Voltar → lista de sites; header Avisos perdia tipo.

## Entrega técnica (Cursor)

- `?tipo=` ↔ sessionStorage por org (`AlertKindFilterSessionSync`)
- Atalho site com `?from=avisos` + botão **Voltar à caixa de avisos**
- Header Avisos → `/avisos` restaura leitura/site/tipo via sessão
- Limpar filtros zera as três preferências de sessão
- Gate A2: rascunho origem consumido; sucessor (jornada MVP) em `proxima-sprint-feature.md`

## Limites

Sem rede externa, novos probes, gasto ou deploy.
