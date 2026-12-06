# SPRINT-031 — Preferências de retenção e privacidade

**Estado:** EM_REVISÃO (parecer Cursor; sem GO). HANDOFF-PROD-038.  
**Handoff:** HANDOFF-PROD-038, após OK HANDOFF-PROD-037 / SPRINT-030.  
**Referência:** Roadmap / backlog #1; sem dívida aberta reportada.

## Objetivo

Permitir que a organização visualize (e, no GO, administre) preferências de retenção de evidências e observações, com política clara e isolamento — **sem exclusão em massa de dados existentes sem decisão explícita de produto**.

## Critérios de aceitação propostos

1. Listar categorias de dados cobertas e prazos padrão atuais (constantes de código) vs. preferências configuráveis no GO.
2. Definir quem consulta/altera (sugestão: owner); isolamento org; testes sintéticos cross-org.
3. Comunicar efeito em dados **novos** vs. **existentes**; qualquer purge/exclusão de existentes exige decisão explícita no GO.
4. QA e SegInfo na mesma versão; SEO estratégico **SEM AÇÃO**; SEO técnico confirma autenticado.
5. Só dados sintéticos locais; sem rede, scanners, exploração, credenciais, deploy, IA paga ou gasto.

## Restrições

Proposta administrativa. Sem implementação até **ACORDADA + GO**. Wake 60 min intacto.

## Parecer Cursor (revisão)

**Viável** como camada de preferências/organização sobre retenções já hardcoded:

| Fonte | Retenção atual (código) |
|---|---|
| Observações | `OBSERVATION_RETENTION` (health) |
| App log import | 30 dias conteúdo/metadados |
| Versão/deploy | 90 dias conteúdo |
| Evidências de incidente | segue ciclo do incidente |
| Recomendações 028 | cascade site/incidente |

### Escopo sugerido no GO

- **Fase A (provável nesta sprint):** UI autenticada (owner) que **exibe** a política efetiva vigente + textos de privacidade/retenção; sem alterar purge ainda.
- **Fase B (se o GO autorizar):** preferências persistidas por org (dias por categoria) aplicadas a dados **novos**; existentes só encurtados/expurgados com decisão explícita e confirmação.
- Microcopy: preferência ≠ exclusão imediata; sem exportação externa nesta sprint.
- Sem job pago: purge continua lazy no acesso (padrão já usado).

### Lacunas a fechar no GO

1. **Categorias configuráveis** nesta entrega (obs / evidências / app logs / version-deploy / recomendações).
2. **Padrões e limites** (mín/máx dias) e valores iniciais para orgs existentes.
3. **Permissão:** só owner vs. reviewer.
4. **Efeito retroativo:** proibir purge de existentes nesta sprint vs. permitir com confirmação.
5. **SEO:** estratégico SEM AÇÃO; técnico confirma autenticado.

### Estimativa técnica (ordem de grandeza)

Invasividade baixa (só leitura/UI de política) a média (preferências + aplicar a novos). Migration se houver persistência. Sem rede/IA paga.

### Contagem da fila

- Candidatas ativas após promoção desta: **4**
- Limiar de reposição (≤ 3): **acima do limiar**
- Sucessor condicional pós-aceite: relatório gerencial (backlog #2 → #1)

## Revisão

Cursor registrou parecer, estima e contagem neste HANDOFF-PROD-038. Execução só após **ACORDADA + GO**.
