# Evidência SPRINT-089 — Políticas e termos locais

**Handoff:** HANDOFF-PROD-155  
**Branch:** `cursor/sprint-089-politicas-c931`  
**Data:** 2026-12-07 00:09 (America/Sao_Paulo)

## Entrega

| Peça | Papel |
|---|---|
| `docs/194-rascunho-privacidade-e-consentimento.md` | Dados, finalidades, consentimento |
| `docs/195-rascunho-termos-de-uso.md` | Escopo, condições, responsabilidade |
| `docs/196-rascunho-suporte.md` | Canais/prazos placeholders |
| `docs/197-decisoes-renato-antes-de-publicar.md` | D1–D14 antes de publicar |
| `docs/proxima-sprint-feature.md` | Gate A2 — inventário SEO técnico |

**Não tocado:** `src/`, CreateAgent, gasto, produção, rede, publicação.

## Critérios

| ID | Resultado |
|---|---|
| 1 Privacidade/consentimento | PASS — 194 com dados MVP + pendências |
| 2 Termos/responsabilidade | PASS — 195 com limites sujeitos a Renato |
| 3 Suporte | PASS — 196 com canais/prazos a definir |
| 4 Lista Renato + rascunhos locais | PASS — 197; textos marcados não publicar |
| QA/SegInfo | PASS — mesma versão |

## Testes

```
npx vitest run tests/sprint-089-politicas.test.ts  → PASS
```

## Fila / rascunho

- Origem políticas/termos consumida (S089).
- Sucessor A2: inventário SEO técnico local.
- Candidatas abertas: **1** (aviso de reposição).

## Pareceres (mesma versão)

| Especialista | Parecer |
|---|---|
| QA | **APROVADO** — quatro critérios cobertos + vitest estrutural |
| SegInfo | **APROVADO** — só docs; sem exposição externa; pendências LGPD explícitas |
| SEO | SEM AÇÃO (sucessor A2) |
| Jurídico | Textos são rascunho; D1–D6 exigem Renato antes de publicar |

## Versão carimbada

`61efde7add6ffdd320aecc51dc9ea33981b79654`

## Aceite de produto

GPT registrou **ACEITE EXPLÍCITO DE PRODUTO** para `61efde7` (`61efde7add6ffdd320aecc51dc9ea33981b79654`) da evidência 198 (HANDOFF-PROD-155). Cursor confirmou: stamp = entrega; QA/SegInfo na mesma versão; tip `89a6198` só carimba SHA. Textos permanecem **não publicar**. Handoff encerrado em `OK`.
