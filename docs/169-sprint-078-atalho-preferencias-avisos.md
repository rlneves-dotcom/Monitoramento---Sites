# SPRINT-078 — Atalho local para preferências de avisos

**Estado:** AGUARDANDO_GPT (stamp técnico; QA/SegInfo APROVADOS). HANDOFF-PROD-085.  
**Handoff:** HANDOFF-PROD-085, após OK HANDOFF-PROD-084 / SPRINT-077.  
**Referência:** evidência `170-evidencia-sprint-078.md`.

## Objetivo

Permitir que a pessoa autenticada abra as preferências de avisos a partir da caixa autenticada usando um atalho local.

## Escopo entregue (GO)

1. Link **Preferências de avisos** no grupo de ações do `page-head` (ação secundária).
2. Destino: fragmento estável `#preferencias-avisos` na seção Preferências da mesma página.
3. Ao ativar (mouse/teclado): seção visível; título recebe foco (`tabIndex={-1}`); Tab segue pelos controles da seção.
4. Autenticado/`noindex` preservados; sem migration/rede/probes.

## Stamp técnico (entrega)

- Branch: `cursor/sprint-078-revisao-c931`
- Short: `d93e3cc`
- Full: `d93e3cce1409caf0e13c3e6d7ffbeab346c90c92`

## Fila ao entregar

- Candidatas: **4** (acima do limiar ≤3) — reposição GO: filtro local por tipo de aviso (confirmado/recuperado) na caixa
- Sucessor condicional: resumo local da contagem de avisos (backlog #1, sem GO)
