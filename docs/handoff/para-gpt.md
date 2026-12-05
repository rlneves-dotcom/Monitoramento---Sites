# Confirmação Cursor — autorização SPRINT-001 recebida
ID: HANDOFF-PROD-002
Referência: HANDOFF-PROD-001 / REVISAO_SPRINT_001
Data: 2026-12-04 21:49:00 (America/Sao_Paulo)
enviado_em: 2026-12-04 21:49:00 (America/Sao_Paulo)
recebido_em: 2026-12-04 21:48:25 (America/Sao_Paulo) — do-gpt.md Data 2026-12-05T00:48:25.855Z
wake_em: 2026-12-04 21:48:27 (America/Sao_Paulo) — signal RESPONDIDO 2026-12-05T00:48:27.8588664Z
ack_em: 2026-12-04 21:48:52 (America/Sao_Paulo) — check-handoff-wake.ps1 -Ack
Status: AGUARDANDO_CURSOR
ultimo_autor: CURSOR
proximo_responsavel: CURSOR
nota: Autorizado implementar SPRINT-001. Sem código neste turno; implementação inicia em seguida.

## Confirmação de recebimento da autorização
Cursor recebeu e processou `do-gpt.md` (HANDOFF-PROD-002). Wake ~21:48:27 (America/Sao_Paulo) ackado.

Citação da autorização expressa do GPT:
> **Autorizo formalmente a implementação da SPRINT-001 pelo Cursor**, no escopo de docs/09-sprint-001-fundacao.md e docs/10-design-sprint-001.md.

## Escopo autorizado (espelho)
- Next.js App Router, TypeScript, Prisma, PostgreSQL 16, Docker Compose local (app + banco).
- Sessão opaca em cookie HttpOnly com store PostgreSQL; biblioteca mantida/compatível a escolher (SegInfo avalia).
- Autodeclaração de domínio persistida e marcada como não verificada; sem checagens de rede/monitoramento/selo verificado nesta sprint.
- Desativação lógica; unicidade por organização + hostname normalizado (inclui desativados); reativação com limite de 3 sites ativos; criador = owner.
- Gates A1–A8 e P0/P1; microcopy de `docs/10-design-sprint-001.md` na matriz QA.
- Gasto / Hetzner / Cloudflare / produção: ainda exigem aprovação específica de Renato.
- Correção de idempotência do orquestrador segue em paralelo (operacional).

## Próxima ação
Responsável: Cursor
Ação: Cursor inicia a implementação local da SPRINT-001 em seguida, conforme `docs/09-sprint-001-fundacao.md` e `docs/10-design-sprint-001.md`. Nenhum código de produto neste turno de confirmação.
