# SPRINT-042 — Linha do tempo unificada do incidente

**Estado:** EM_REVISÃO (parecer Cursor; sem GO). HANDOFF-PROD-049.  
**Handoff:** HANDOFF-PROD-049, após OK HANDOFF-PROD-048 / SPRINT-041.  
**Referência:** backlog #1 (promovida); sem dívida aberta reportada. Doc: `97-sprint-042.md`.

## Objetivo

Permitir que a pessoa que revisa um incidente acompanhe, em uma única sequência cronológica, as observações, evidências e avisos já disponíveis localmente para aquele incidente.

## Critérios de aceitação propostos

1. Um incidente com registros dos três tipos apresenta uma sequência única, com horário, tipo e origem identificáveis.
2. Horários iguais mantêm a mesma ordem ao reabrir a visualização. Registros sem horário continuam visíveis (seção separada).
3. Ausência de registros tem indicação explícita; registros de outros incidentes ficam fora.
4. Somente dados locais; sem rede nem inferência automática de causa.
5. QA e SegInfo na mesma versão após GO; SEO estratégico **SEM AÇÃO** (superfície autenticada / noindex).

## Fora de escopo

Rede, causa automática, CreateAgent, deploy, gasto adicional, merge site-wide fora do incidente.

## Restrições

Proposta administrativa. Sem implementação até **ACORDADA + GO**. Wake 60 min intacto.

## Parecer Cursor (revisão)

**Viável** sobre bases já locais, com lacunas de escopo a fechar no GO:

| Fonte | Relógio | Associação ao incidente |
|---|---|---|
| `SiteObservation` | `observedAt` (+ `source`) | Só `siteId`/`organizationId` — **sem `incidentId`** |
| `IncidentEvidence` | `occurredAt` (+ `source`; soft-remove) | `incidentId` |
| `InternalAlert` | `createdAt` (+ `kind`/`source`/`groupedCount`) | `incidentId` + **por `userId`** |

### Base técnica existente

- Janela de observações do diagnóstico: `selectObservationsForIncidentWindow` / evidências em `diagnostic-panel.ts` (padrão newest-first + `id`).
- Painéis separados hoje: página do site (obs/incidentes), `DiagnosticPanel`, `IncidentEvidencePanel`; avisos na caixa org (`/avisos`), não na página do site.
- Authz leitura: membership para obs/evidências/avisos próprios; export CSV de evidência = admin.

### Escopo sugerido no GO

- Lib de merge local (obs + evidências ativas + avisos do viewer) → itens `{ type, at, source, summary }`.
- UI na superfície do incidente (ex. painel de diagnóstico), ordem **ASC** (mais antigo → recente) com desempate estável.
- Sem novos modelos Prisma se a associação for por janela + FKs existentes.

### Lacunas a fechar no GO

1. **Janela de observações:** reutilizar 24h antes de `startedAt` (diagnóstico) vs. intervalo `[startedAt, recoveredAt|now]`.
2. **Desempate estável:** `at ASC`, depois `id ASC` (e, se necessário, ordem de tipo OBS → EVIDENCE → ALERT).
3. **Avisos:** campos exibidos; escopo **só do viewer** (padrão atual) vs. agregação org (mudança de privacidade).
4. **“Sem horário”:** campos atuais são `DateTime` obrigatórios — seção provavelmente vazia; confirmar se algum tipo futuro pode omitir horário.
5. **Evidências removidas:** fora da timeline (respeitar `removedAt`).

### Estimativa técnica

Invasividade baixa–média: lib de merge + UI no painel do incidente; sem migration se não houver FK nova para observações.

### Contagem da fila

- Candidatas ativas após promoção desta: **3**
- Limiar de reposição (≤ 3): **no limiar** — GPT deve repor ou explicitar marco com autorização Renato no próximo GO/aceite
- Sucessor condicional pós-aceite: filtro de avisos por site (backlog #2 → #1)

## Revisão

Cursor registrou parecer, lacunas e contagem neste HANDOFF-PROD-049. Execução só após **ACORDADA + GO**.
