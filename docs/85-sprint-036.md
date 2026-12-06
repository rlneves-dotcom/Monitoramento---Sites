# SPRINT-036 — Alertas observacionais com deduplicação

**Estado:** EM_REVISÃO (parecer Cursor; sem GO). HANDOFF-PROD-043.  
**Handoff:** HANDOFF-PROD-043, após OK HANDOFF-PROD-042 / SPRINT-035.  
**Referência:** backlog #1; sem dívida aberta reportada. Doc: `85-sprint-036.md`.

## Objetivo

Alertas internos que sinalizam ocorrências observadas e **silenciam repetições** da mesma ocorrência no período — sem canal externo pago nem publicação.

## Critérios de aceitação propostos

1. Primeira ocorrência elegível gera um aviso; repetições na janela acordada não geram novos.
2. Ocorrências distintas (chave diferente) alertam de forma independente; reabertura só pela regra acordada.
3. Canal somente interno (`/avisos`); autenticação; isolamento por org; noindex.
4. QA e SegInfo na mesma versão; SEO estratégico **SEM AÇÃO**; SEO técnico confirma noindex/auth.
5. Só dados locais/sintéticos; sem e-mail/SMS, rede paga, deploy, CreateAgent, gasto ou IA paga.

## Restrições

Proposta administrativa. Sem implementação até **ACORDADA + GO**. Wake 60 min intacto.

## Parecer Cursor (revisão)

**Viável** sobre o núcleo já existente:

| Base | Conteúdo |
|---|---|
| `src/lib/alerts.ts` | `InternalAlert`, `alertEmission`, `alertDedupeKey(incidentId\|kind)` |
| `/org/.../avisos` | Lista + preferências; microcopy “sem e-mail/SMS” |
| Saúde | Incidente OPEN/CONFIRMED já evita reabrir o mesmo; emite CONFIRMED/RECOVERED |

### Escopo sugerido no GO

- **Eventos elegíveis (fechar):** manter CONFIRMED/RECOVERED e/ou ampliar (ex. SUSPECT)? Preferência técnica: **não ampliar kinds** nesta sprint — endurecer janela/silêncio sobre o modelo atual.
- **Chave:** hoje `incidentId|kind` (vitalício via `alertEmission`). GO deve dizer se a dedupe passa a ser **por janela temporal** (ex. N horas por `siteId|condition|kind`) ou permanece vitalícia com silêncio explícito na UI.
- **Reabertura:** após RECOVERED + novo incidente; ou após expirar a janela.
- **UI:** indicar “silenciado / agrupado” na lista de avisos quando houver repetição no período.

### Lacunas a fechar no GO

1. Eventos elegíveis (lista fechada).
2. Chave de deduplicação e se é vitalícia vs. janela.
3. Duração da janela e fuso (America/Sao_Paulo).
4. Regra de reabertura e microcopy de silêncio.

### Estimativa técnica (ordem de grandeza)

Invasividade baixa–média se restringir a janela/silêncio sobre `alerts.ts` + UI avisos; média se novos kinds/eventos.

### Contagem da fila

- Candidatas ativas após promoção desta: **3**
- Limiar de reposição (≤ 3): **no limiar** — reposição cabe ao GPT no próximo GO/aceite
- Sucessor condicional pós-aceite: hipóteses assistidas de diagnóstico (backlog #2 → #1)

## Revisão

Cursor registrou parecer, estima e contagem neste HANDOFF-PROD-043. Execução só após **ACORDADA + GO**.
