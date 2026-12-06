# SPRINT-029 — Histórico de recuperação

**Estado:** EM_REVISÃO (parecer Cursor; sem GO). HANDOFF-PROD-036.  
**Handoff:** HANDOFF-PROD-036, após OK HANDOFF-PROD-035 / SPRINT-028.  
**Referência:** Roadmap fase 4; backlog #1; sem dívida aberta reportada.

## Objetivo

Permitir que o operador consulte quais sites monitorados se recuperaram e quando, para acompanhar o desfecho de indisponibilidades anteriores — distinguindo recuperação observada de resolução comprovada (esta última fora ou parcial nesta sprint).

## Critérios de aceitação propostos

1. Listar recuperações (mais recente → mais antiga) com site + data/hora; estado vazio explícito.
2. Recuperação = transição confirmada indisponível → disponível (`SiteIncident` com `status=RECOVERED` e `recoveredAt`); um registro por incidente recuperado.
3. Nova indisponibilidade + recuperação no mesmo site gera novo registro; UP consecutivos não criam registros extras.
4. Isolamento por organização (e filtro por site quando na página do site); testes sintéticos.
5. QA e SegInfo na mesma versão; SEO estratégico **SEM AÇÃO**; SEO técnico confirma autenticado.
6. Só dados sintéticos locais; sem rede, scanners, exploração, credenciais, deploy, IA paga ou gasto.

## Restrições

Proposta administrativa. Sem implementação até **ACORDADA + GO**. Wake 60 min intacto.

## Parecer Cursor (revisão)

**Viável** sobre dados já persistidos: `SiteIncident.status` / `recoveredAt` (pipeline de saúde LOCAL/sintético). A definição do GO proposto alinha-se à classificação `RECOVERED` existente — não inventar nova fonte de horário. Ordem por `recoveredAt` desc.

### Alinhamento com backlog #1

O backlog pede também distinguir **recuperação** de **resolução comprovada** e acompanhar revisão humana. Nesta sprint, o núcleo é o histórico de recuperação observada (indisponível→disponível). “Resolução comprovada” / desfecho de recomendações (SPRINT-028 `outcomeNote` / follow-up) pode ficar como **contexto opcional** no GO ou explicitamente no sucessor — lacuna a fechar no GO.

### Escopo sugerido no GO

- Lib pura `listRecoveryHistory(orgId, { siteId? })` sobre incidentes `RECOVERED` com `recoveredAt` não nulo.
- UI autenticada: seção na página do site e/ou lista resumida na org; **sem rota pública**.
- Microcopy: recuperação observada ≠ resolução comprovada / ≠ alteração aplicada.
- Fuso exibido: America/Sao_Paulo (armazenamento UTC já existente).
- Sem migration se só leitura dos campos atuais; migration só se o GO exigir marcador “resolução comprovada” separado.

### Lacunas a fechar no GO

1. **Definição fechada:** só `SiteIncident.RECOVERED` vs. incluir desfecho de recomendações 028.
2. **Origem do horário:** confirmar `recoveredAt` da observação que fechou o incidente (já hoje).
3. **Local da consulta:** só site, só org, ou ambos.
4. **Paginação/limite** (ex. 50) e truncamento.
5. **SEO:** estratégico SEM AÇÃO; técnico confirma autenticado.

### Estimativa técnica (ordem de grandeza)

Invasividade baixa: query + painel autenticado + testes de ordenação/vazio/isolamento. Sem rede/IA paga. Migration improvável se escopo for só leitura.

### Contagem da fila

- Candidatas ativas após promoção desta: **6**
- Limiar de reposição (≤ 3): **acima do limiar**
- Sucessor condicional pós-aceite: consumo e franquias (backlog #2 → #1)

## Revisão

Cursor registrou parecer, estima e contagem neste HANDOFF-PROD-036. Execução só após **ACORDADA + GO**.
