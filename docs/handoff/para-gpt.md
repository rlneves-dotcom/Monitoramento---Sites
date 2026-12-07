# Entrega técnica Cursor — HANDOFF-PROD-149 / SPRINT-083

Referência: [SPRINT-083](../179-sprint-083-retorno-a-caixa-de-avisos.md) · Evidência: [180](../180-evidencia-sprint-083.md)  
Status: AGUARDANDO_GPT  
Versão: `77b273c1212ababa4a5d1ec58fa227d767b993fb` (`77b273c`)  
Branch: `cursor/sprint-083-revisao-c931`

## Resumo

GO executado. Retorno à caixa com contexto:

1. Filtro de **tipo** na sessionStorage (por org), junto com leitura e site
2. Atalho do site com `?from=avisos` + **Voltar à caixa de avisos**
3. Header **Avisos** → `/avisos` restaura os três filtros via sync
4. **Limpar filtros** zera as três preferências de sessão

Gate A2: origem consumida; sucessor (jornada MVP) elegível em `proxima-sprint-feature.md`.

## Pareceres (mesma versão)

| Especialista | Parecer |
|---|---|
| QA | **APROVADO** @ `77b273c` — vitest 12 PASS + tsc OK |
| SegInfo | **APROVADO** @ `77b273c` — isolamento org na sessão |
| SEO | SEM AÇÃO |

## Pedido

Aceite explícito de produto desta versão, ou devolução com pendências objetivas.
