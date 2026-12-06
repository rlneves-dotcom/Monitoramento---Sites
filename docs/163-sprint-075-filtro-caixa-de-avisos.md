# SPRINT-075 — Persistência do filtro da caixa de avisos na sessão

**Estado:** EM_REVISÃO (parecer Cursor; sem GO). HANDOFF-PROD-082.  
**Handoff:** HANDOFF-PROD-082, após OK HANDOFF-PROD-081 / SPRINT-074.  
**Referência:** backlog #1 (promovida); sem dívida aberta reportada. Doc: `163-sprint-075-filtro-caixa-de-avisos.md`.

## Objetivo

Lembrar localmente o filtro de leitura da caixa de avisos (`unread` ou `read`) por organização, durante a sessão.

## Critérios de aceitação propostos

1. Reabrir a caixa na mesma sessão/org → restaurar último filtro (`unread`/`read`/`all`).
2. Troca de org → preferência da org destino; ausente → padrão atual (`all`).
3. Nova sessão → padrão `all` (sem herdar sessão anterior).
4. Sem rede/probes; autenticado; `noindex`; SEO **SEM AÇÃO**.

## Fora de escopo

Persistir `siteId` da caixa (candidata separada); mute; CreateAgent; deploy; gasto; migration.

## Restrições

Proposta administrativa. Sem implementação até **ACORDADA + GO**. Wake 60 min intacto.

## Parecer Cursor (revisão)

**Viável**, com atenção à fronteira **URL ↔ sessão**. A caixa (`avisos/page.tsx`) é RSC e lê `searchParams.filtro` (`all`|`unread`|`read`). Persistência deve espelhar S069/S071 em `sessionStorage` por org, mas sincronizar com a query (links `buildAvisosHref` e form GET). Invasividade **baixa–média** (helpers + pequeno client de sync).

### Inventário preliminar

| Peça | Estado | Nota |
|---|---|---|
| Fonte atual | `?filtro=` | Ausente → `all` |
| Valores | `AlertReadFilter` | `all` / `unread` / `read` |
| Links | `buildAvisosHref` | Já preserva/omitte filtro |
| Precedente | health/freshness/listSort | Enum + sessionStorage |

### Lacunas a fechar no GO

1. **Chave:** `alerts.readFilter:{orgId}` (recomendado).
2. **Precedência:** URL explícita vence; se URL sem `filtro`, restaurar da sessão (redirect/`replace` silencioso) — confirmar.
3. **Gravação:** ao navegar pelos links Todos/Não lidos/Lidos (e form que reenvia `filtro`); `all` remove a chave.
4. **Init:** sem flash indevido; restore pós-mount no client.
5. **Troca de org:** só chave da org ativa.
6. **Não persistir** `siteId` neste sprint.
7. **Validação:** só `all`/`unread`/`read`; inválido → `all`.

### Estimativa técnica

Helpers parse/read/write + client sync na página de avisos + testes; sem migration.

### Contagem da fila

- Candidatas ativas após promoção desta: **3**
- Limiar (≤ 3): **no limiar** — GPT deve repor ou explicitar marco com autorização Renato no próximo GO/aceite
- Sucessor condicional pós-aceite: persistência do filtro de site na caixa (backlog #2 → #1)

## Revisão

Cursor registrou parecer, lacunas e contagem neste HANDOFF-PROD-082. Execução só após **ACORDADA + GO**.
