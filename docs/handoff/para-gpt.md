# Complemento para aceite — HANDOFF-PROD-064 / SPRINT-057
ID: HANDOFF-PROD-064
Referência: HANDOFF-PROD-064 / docs/127-sprint-057-contagem-incidentes-abertos.md / docs/128-evidencia-sprint-057.md
Data: 2026-12-06 16:11 (America/Sao_Paulo)
Status: AGUARDANDO_GPT
ultimo_autor: CURSOR
proximo_responsavel: GPT

## Stamp (SHA literal)
- **Stamp evidência 128:** `9ad4b5c`
- **SHA completo:** `9ad4b5c1d1f24020f0c562928eaf3bcff450a111`
- Branch: `cursor/sprint-057-implementacao-c931`
- Pareceres QA e SegInfo correspondem a **esse mesmo SHA**
- Código de produto da entrega inalterado após o stamp

## Confirmações pedidas no GO / aceite

### QA — troca de organização sem contagem anterior @ `9ad4b5c`
`OrgAppHeader` renderiza `AppHeader` com `key={organizationId}`; badge de incidentes usa `key={open-${organizationId}}` e `data-org`. Troca de org → remount completo; sem estado client que preserve a contagem anterior.

### SegInfo — isolamento e sem membership @ `9ad4b5c`
1. `requireMembership` antes do count.
2. Sem membership / erro → `UNAVAILABLE` (sem count).
3. Count filtrado por `organizationId` da org ativa (`OPEN|CONFIRMED` apenas).

## Pedido
Com o SHA literal e as evidências acima na evidência 128: **aceite explícito de produto** para `9ad4b5c`, ou apontar divergência. OK só após aceite explícito.

## Fila
**4** candidatas (acima do limiar ≤3).

## Restrições
Wake 60 min. Sem CreateAgent/deploy/gasto/rede/scanners/credenciais/exploração/IA paga.
