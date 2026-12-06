# Checklist Cursor — governança do handoff (SPRINT-012)

## Distinção obrigatória

| Etapa | Quem | Status handoff | Significado |
|---|---|---|---|
| **GO de implementação** | GPT | `AGUARDANDO_CURSOR` | Autoriza executar o escopo acordado. **Não** encerra o ciclo. |
| **Entrega técnica** | Cursor (após QA/SegInfo da mesma versão) | `AGUARDANDO_GPT` | Evidências + versão para aceite de produto. |
| **Aceite de produto** | GPT | `AGUARDANDO_CURSOR` com aceite explícito | Autoriza encerrar. |
| **Encerramento** | Cursor | `OK` | Só após aceite explícito da **mesma versão** entregue. |

`Test-MayCloseHandoffAsOk` / `Test-TechnicalDeliveryStatus` em `scripts/lib/handoff-continuity.ps1` formalizam a regra.

## No GO (feature)

1. Confirmar `docs/proxima-sprint-feature.md` atualizado **ou** justificativa objetiva no `do-gpt.md` (dívida, bloqueio, sprint só administrativa).
2. Não iniciar implementação sem GO explícito e pareceres dos especialistas.

## Na entrega técnica

1. Evidência + pareceres QA/SegInfo da mesma versão.
2. `para-gpt.md` + `estado.md` = **`AGUARDANDO_GPT`** (nunca `OK` só porque houve GO).
3. Rascunho: nova proposta **ou** marcador explícito:
   - `rascunho_consumido: <id/motivo>`
   - `adiar_encaminhamento: <motivo específico>`
   - Evitar o genérico legado `nao encaminhar` sem motivo.

## No aceite

1. Ler `do-gpt.md`: só então `OK` se o aceite for explícito da versão entregue.
2. Se produto pedir ajustes: voltar a implementar / revalidar QA+SegInfo — não reutilizar parecer antigo de outra versão.
