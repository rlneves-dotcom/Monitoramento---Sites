# SPRINT-084 — Jornada integrada de demonstração do MVP

**Status:** EM_REVISÃO (HANDOFF-PROD-150). Parecer Cursor enviado — aguardando GO explícito.
**Origem:** HANDOFF-PROD-150, continuidade A1 após aceite HANDOFF-PROD-149 (SPRINT-083).

## Problema e objetivo

Operadores e revisores precisam percorrer um cenário sintético local para validar o MVP. A jornada integra cadastro, autorização, observação, incidente, evidência, revisão, recuperação e relatório, com estados verificáveis e lacunas registradas.

## Escopo

Cenário sintético local na área autenticada, com isolamento por organização e sem rede externa, gasto ou deploy.

## Critérios de aceite propostos

1. Um operador e um revisor conseguem percorrer, conforme suas permissões, os oito marcos da jornada no mesmo cenário.
2. O cenário permite verificar a coerência entre os estados da observação, do incidente, da evidência, da revisão e da recuperação. O relatório reflete o estado final observado.
3. As lacunas encontradas são registradas com o marco afetado, o comportamento observado e o impacto na jornada.
4. Uma sessão de outra organização não consegue acessar os dados do cenário.

## Parecer de revisão (Cursor)

**Viabilidade:** alta — os oito marcos já existem como peças locais separadas na área autenticada (`sites`, autorização, probe/observação, incidente, evidência, painéis de revisão/diagnóstico, recuperação, relatório). Não há orquestração unificada hoje.

**Lacunas observáveis (pré-GO):**

| Tema | Achado |
|---|---|
| Orquestração | Sem fluxo guiado que amarre os 8 marcos num cenário único |
| Autorização | Atalho de probe local cria site já `APPROVED` (pula dual-reviewer) |
| Seed | `scripts/seed-synthetic-health.ts` / cenários sintéticos existem, mas não como jornada de produto na UI |
| Lacunas | Sem registro estruturado de lacuna por marco da jornada |
| Coerência | Verificação hoje é manual entre páginas/painéis |

**Verificabilidade dos critérios:** adequada após GO, desde que a implementação entregue (a) um cenário local autenticado percorrível por operador/revisor, (b) checagens observáveis de coerência + relatório final, (c) registro de lacunas por marco, (d) isolamento por `organizationId` (já padrão nas libs).

**Especialistas (revisão documental):** QA / SegInfo / SEO / demais — SEM AÇÃO até GO; validam na mesma versão da entrega.

## Limites

Sem rede externa, novos probes externos, CreateAgent, gasto ou deploy. Execução condicionada a **GO explícito**.
