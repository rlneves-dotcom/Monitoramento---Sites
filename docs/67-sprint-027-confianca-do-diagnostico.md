# SPRINT-027 — Confiança do diagnóstico

**Estado:** EM_REVISÃO (parecer Cursor; sem GO). HANDOFF-PROD-034.  
**Handoff:** HANDOFF-PROD-034, após OK HANDOFF-PROD-033 / SPRINT-026.  
**Referência:** Fase 3 roadmap; sem dívida aberta reportada.

## Objetivo

Propor um modelo transparente de confiança para hipóteses sobre defeitos operacionais, com base em evidências autorizadas e revisão humana. A saída deve mostrar as evidências que sustentam a classificação e as lacunas que a limitam. A determinação de causa raiz cabe à revisão humana.

## Critérios de aceitação propostos

1. Exigir evidência mínima (org/site) para atribuir confiança; especificar sinais/combinações; registrar insuficiente quando faltar.
2. Isolamento por organização e site (sintético cross-org e cross-site).
3. Explicitar limites; tratar ausentes/incompletas/contraditórias; testes sintéticos e regressão.
4. QA e SegInfo na mesma versão; SEO estratégico **SEM AÇÃO**; SEO técnico confirma.
5. Só dados sintéticos locais; sem rede, scanners, exploração, credenciais, deploy, IA paga ou gasto.

## Restrições

Proposta administrativa. Sem implementação até **ACORDADA + GO**. Wake 60 min intacto.

## Parecer Cursor (revisão)

**Viável** sobre o painel da SPRINT-026 e as fontes já existentes (`SiteIncident`, observações, `IncidentEvidence`, lacunas). Modelo **determinístico e auditável** (regras explícitas + revisão humana) — não usar IA paga nesta sprint. Sem implementação até GO explícito.

### Escopo sugerido no GO

- Função pura `computeDiagnosticConfidence(view)` → níveis fechados, ex.: `INSUFICIENTE` | `BAIXA` | `MODERADA` | `ALTA` (nomes a fechar no GO).
- Entradas: contagens/tipos de evidência ativa, hipóteses, presença de versão/deploy, lacunas estruturais do painel 026 — **sem** AppLogImport como sinal automático.
- Saída: nível + lista de fatores que sustentam + lista de lacunas que limitam; microcopy “confiança ≠ causa raiz”.
- Persistência opcional: gravar snapshot no incidente só se o GO exigir; senão, cálculo sob demanda no painel.
- UI: seção no `DiagnosticPanel` existente (sem rota nova).

### Lacunas a fechar no GO

1. **Evidência mínima:** quais combinações (ex. ≥1 evidência não-hipótese + observação na janela) vs. `INSUFICIENTE`.
2. **Pesos/regras** para ausente, incompleto e contraditório (ex. hipótese sem evidência → teto BAIXA).
3. **Persistir ou não** o nível; retenção se persistir.
4. **Permissão:** só leitura com `requireMembership` (mesmo do painel).
5. **SEO:** estratégico SEM AÇÃO; técnico confirma autenticado.

### Estimativa técnica (ordem de grandeza)

Invasividade baixa: lib pura + seção no painel 026; testes unitários de regras/isolamento/regressão. Migration só se houver persistência. Sem rede/IA paga.

### Contagem da fila

- Candidatas ativas após promoção desta: **8**
- Limiar de reposição (≤ 3): **acima do limiar**
- Sucessor condicional pós-aceite: recomendações de manutenção (backlog #2 → #1)

## Revisão

Cursor registrou parecer, estima e contagem neste HANDOFF-PROD-034. Execução só após **ACORDADA + GO**.
