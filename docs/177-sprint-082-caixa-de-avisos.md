# SPRINT-082 — Conclusão da experiência da caixa de avisos

**Status:** EM_REVISÃO (HANDOFF-PROD-148). Parecer Cursor enviado — aguardando GO explícito.
**Origem:** HANDOFF-PROD-148, continuidade A1 após o aceite de HANDOFF-PROD-147 (SPRINT-081).

## Objetivo

Permitir que usuários da área privada abram o contexto do site a partir de um aviso, filtrem os avisos por tipo e exportem a lista filtrada.

## Critérios de aceite propostos

1. O atalho de cada aviso aplicável leva ao contexto do site por uma rota local autorizada e respeita as permissões do usuário.
2. O filtro por tipo (confirmado ou recuperado) funciona em conjunto com os filtros existentes. A interface indica quando a combinação não retorna resultados e permite limpar os filtros.
3. O CSV corresponde à lista filtrada, respeita o isolamento dos dados e inclui apenas os campos necessários.
4. Atalho, filtros e exportação funcionam nos tamanhos de tela suportados e são acessíveis por teclado. A revisão inclui verificações de regressão na caixa de avisos.
5. QA e SegInfo registram suas verificações na mesma versão. SEO estratégico fica como SEM AÇÃO, e a revisão técnica confirma que a área permanece privada.

## Limites

Sem rede externa, novos probes, gasto ou deploy. A próxima ação é a revisão documental pelo Cursor.
