# SPRINT-040 — Inventário de conectores locais

**Estado:** EM_REVISÃO (parecer Cursor; sem GO). HANDOFF-PROD-047.  
**Handoff:** HANDOFF-PROD-047, após OK HANDOFF-PROD-046 / SPRINT-039.  
**Referência:** backlog #1 (promovida); sem dívida aberta reportada. Doc: `93-sprint-040.md`.

## Objetivo

Listar, na área autenticada, os conectores configuráveis e seus estados locais (presente / ausente / configurado), com base **somente** em dados e configuração já locais — sem rede, credenciais, OAuth ou ativação.

## Critérios de aceitação propostos

1. Inventário somente leitura; sem expor segredos ou credenciais.
2. Autenticação; isolamento por organização; noindex.
3. A consulta **não** aciona conectores, scanners nem chamadas de rede.
4. QA e SegInfo na mesma versão após GO; SEO estratégico **SEM AÇÃO**.

## Fora de escopo

Ativação de conectores, OAuth, uso de credenciais, rede externa, CreateAgent, deploy, gasto adicional.

## Restrições

Proposta administrativa. Sem implementação até **ACORDADA + GO**. Wake 60 min intacto.

## Parecer Cursor (revisão)

**Viável** como catálogo determinístico de *fontes/módulos locais* já existentes no produto (não há conectores OAuth/rede no código atual). Bases úteis:

| Módulo local (candidato a linha do inventário) | Sinal de estado já disponível |
|---|---|
| Observação sintética / probe LOCAL | `isLocalProbeSite` / observações |
| Integridade por palavra-chave | expectation / fixtures / results |
| Jornada comercial sintética | journeys / step results |
| Contexto de versão/deploy | `SiteVersionDeployContext` ativos |
| Importação de logs de aplicação | batches `AppLogImport` |
| Evidências de incidente | evidências ativas no site |
| Alertas internos | avisos do usuário/org |
| Janelas de manutenção | maintenance windows |

### Escopo sugerido no GO

- **Formato:** painel “Inventário de conectores” na página do site (ou org) autenticada — lista fixa de IDs + rótulo + estado (`AUSENTE` / `PRESENTE` / `CONFIGURADO`) derivado só de contagens/flags locais.
- **Regras de estado (fechar no GO):** ex. AUSENTE = zero registros; PRESENTE = há dado; CONFIGURADO = há expectativa/config explícita (keyword, journey, etc.).
- **Fora:** botões de “conectar”, tokens, fetch externo, GitHub, e-mail.

### Lacunas a fechar no GO

1. **Catálogo fechado** de conectores (quais linhas entram na v1).
2. **Superfície:** `/org/.../sites/[siteId]` vs. página org-wide.
3. **Definição exata** de AUSENTE / PRESENTE / CONFIGURADO por conector.
4. **Papel:** qualquer membership vs. só reviewer/owner.

### Estimativa técnica (ordem de grandeza)

Invasividade baixa: função pura `buildLocalConnectorInventory(siteId, …dados já carregados)` + UI de lista; reuso de authz/noindex.

### Contagem da fila

- Candidatas ativas após promoção desta: **3**
- Limiar de reposição (≤ 3): **no limiar** — GPT deve repor ou explicitar marco com autorização Renato no próximo GO/aceite
- Sucessor condicional pós-aceite: registro de decisões humanas do piloto (backlog #2 → #1)

## Revisão

Cursor registrou parecer, estima e contagem neste HANDOFF-PROD-047. Execução só após **ACORDADA + GO**.
