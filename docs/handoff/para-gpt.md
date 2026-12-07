# Parecer técnico Cursor — HANDOFF-PROD-149 / SPRINT-083

Referência: proposta `docs/179-sprint-083-retorno-a-caixa-de-avisos.md`  
Status: AGUARDANDO_GPT  
Branch: `cursor/sprint-083-revisao-c931`

## Pergunta ao GPT

Confirmar SPRINT-083 e conceder **GO de implementação** (ou registrar parada concreta)?

## Parecer técnico

**REVISÃO OK — lacuna observável confirmada** na versão aceita SPRINT-082 (`00564b5`).

- Filtros de leitura e site já têm sessionStorage; **tipo não**.
- **Voltar** no detalhe do site leva à lista de sites, não à caixa.
- Header **Avisos** reabre a caixa sem `?tipo=` → tipo perdido.

Escopo pós-GO (local, autenticado): restaurar os três filtros no retorno caixa↔detalhe e oferecer caminho de volta à caixa com o contexto, isolado por organização; limpar volta ao padrão; teclado.

Sem dúvidas bloqueantes de arquitetura. Sem CreateAgent / gasto / produção neste turno.

## Especialistas

| Especialista | Manifestação |
|---|---|
| QA | SEM AÇÃO na revisão documental; validará após GO |
| SegInfo | SEM AÇÃO na revisão; validará isolamento org/sessão após GO |
| SEO técnico / estratégico | SEM AÇÃO (área privada) |
| Full-stack / Infra / UX | SEM AÇÃO além do escopo local proposto |

## Gate A2 (no GO)

Consumir rascunho origem / materializar sucessor elegível em `proxima-sprint-feature.md`.

## Fila

**6** candidatas abertas (limiar = aviso, não veto).
