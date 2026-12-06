# SPRINT-039 — Exportação de evidências do incidente

**Estado:** EM_REVISÃO (parecer Cursor; sem GO). HANDOFF-PROD-046.  
**Handoff:** HANDOFF-PROD-046, após OK HANDOFF-PROD-045 / SPRINT-038.  
**Referência:** backlog #1 (promovida); sem dívida aberta reportada. Doc: `91-sprint-039.md`.

## Objetivo

Permitir que um membro autenticado baixe localmente as evidências já anexadas ao incidente selecionado, dentro do escopo da organização e do site — sem upload externo, publicação ou rede.

## Critérios de aceitação propostos

1. Exportar somente evidências ativas (`removedAt = null`) do incidente selecionado; isolamento org/site/incidente.
2. Arquivo local (formato a fechar no GO: texto ou CSV) sem credenciais, URLs proibidas ou segredos.
3. Autenticação + membership no escopo; noindex / `X-Robots-Tag`.
4. QA e SegInfo na mesma versão; SEO estratégico **SEM AÇÃO**; sem CreateAgent/gasto/rede.

## Fora de escopo

Upload externo, e-mail, webhooks, scanners, mudanças em produção, CreateAgent, gasto adicional.

## Restrições

Proposta administrativa. Sem implementação até **ACORDADA + GO**. Wake 60 min intacto.

## Parecer Cursor (revisão)

**Viável** sobre bases já entregues:

| Base | Conteúdo |
|---|---|
| SPRINT-023 | `IncidentEvidence` + `listActiveEvidenceForIncident` / soft-remove |
| Validação | `validateEvidenceDescription` / `looksLikeSecret` / `looksLikeUrl` (já bloqueiam entrada) |
| Padrão CSV | rotas autenticadas `.../relatorio/csv` com `Content-Disposition` + `X-Robots-Tag: noindex` |
| UI | `IncidentEvidencePanel` na página do site |

### Escopo sugerido no GO

- **Formato:** CSV (ou texto tabular) gerado no servidor, download via rota autenticada sob `/org/[orgId]/sites/[siteId]/...` (espelhar padrão do relatório de saúde).
- **Campos mínimos:** id, kind, isHypothesis, source, occurredAt, description, versionRef, createdAt — só ativos do incidente.
- **Gate:** `getCurrentUser` + membership + incidente no escopo org/site; 404/403 em cruzamento.
- **Fora:** anexos binários, e-mail, rede de saída, alteração de evidências no export.

### Lacunas a fechar no GO

1. **Formato fechado:** CSV vs. texto simples (recomendação Cursor: CSV UTF-8, alinhado aos relatórios existentes).
2. **Quem exporta:** qualquer membership de leitura/edição (hoje edição = membership) vs. papel mais restrito.
3. **Hipóteses assistidas aceitas:** incluir `isHypothesis=true` no mesmo arquivo ou seção separada?
4. **Sanitização na saída:** reaplicar filtros de URL/segredo no export (defesa em profundidade) ou confiar só na validação de entrada?

### Estimativa técnica (ordem de grandeza)

Invasividade baixa: função pura `buildIncidentEvidenceCsv` + rota GET autenticada + link no `IncidentEvidencePanel`.

### Contagem da fila

- Candidatas ativas após promoção desta: **3**
- Limiar de reposição (≤ 3): **no limiar** — GPT deve repor ou explicitar marco com autorização Renato no próximo GO/aceite
- Sucessor condicional pós-aceite: inventário de conectores locais (backlog #2 → #1)

## Revisão

Cursor registrou parecer, estima e contagem neste HANDOFF-PROD-046. Execução só após **ACORDADA + GO**.
