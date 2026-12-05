# Evidência SPRINT-001 — Fundação

**Versão:** `sprint-001-fundacao` (branch `cursor/sprint-001-fundacao-186b`)  
**Data:** 2026-12-04 22:05 (America/Sao_Paulo)  
**Ambiente:** local (Docker Compose Postgres 16 na porta 5433; Next.js 15.5.29)

## Critérios A1–A8

| ID | Resultado | Evidência |
|---|---|---|
| A1 | PASS | `README.md`, `docker-compose.yml`, `.env.example` (sem segredos); `prisma migrate` aplicada; `.env` no `.gitignore` |
| A2 | PASS | Cadastro/login/logout; cookie `ms_session` HttpOnly; rotas protegidas redirecionam sem sessão |
| A3 | PASS | `tests/isolation.test.ts` — membership no servidor; org B não lê/cria na org A |
| A4 | PASS | Autodeclaração persistida (`authorizationVerified=false`); unique `(organizationId, hostnameNormalized)`; sem HTTP ao destino |
| A5 | PASS | `maxSites=3` (ativos); `tests/sites-policy.test.ts`; microcopy de limite |
| A6 | PASS | UI PT-BR conforme `10-design-sprint-001.md` (vazio, erro, sucesso, limite, confirmação desativar) |
| A7 | PASS | `npx vitest run` → 18/18; `npm run build` OK; pareceres QA e SegInfo abaixo (mesma versão) |
| A8 | PASS | Sem deploy/gasto cloud; dívida residual listada |

## Matriz QA (microcopy + fluxo)

| Caso | Esperado | Resultado |
|---|---|---|
| Login inválido | “Não foi possível entrar…” | PASS (código + UI) |
| Lista vazia | microcopy `MICROCOPY.empty` | PASS |
| Declaração obrigatória | checkbox + escopo | PASS |
| Situação do site | “Autorização declarada — ainda não verificada” + “O monitoramento não foi iniciado.” | PASS |
| Duplicata | “Este endereço já está cadastrado nesta organização.” | PASS (teste) |
| Limite 4º ativo | “Você atingiu o limite de sites ativos desta organização.” | PASS (teste) |
| Sucesso criar/editar/desativar | microcopies de sucesso | PASS |
| Desativar | confirmação com texto do design | PASS (UI) |
| Isolamento 2 orgs | sem acesso cruzado | PASS (teste) |
| Build produção | `next build` | PASS |

**Veredito QA:** APROVADO na versão `sprint-001-fundacao` (testes automatizados + build). UAT visual manual do patrocinador recomendado, não bloqueante para aceite técnico.

## SegInfo — P0/P1

| ID | Severidade | Controle | Resultado |
|---|---|---|---|
| S-P0-1 | P0 | Sessão opaca: token só no cookie; hash SHA-256 no Postgres | PASS (`session-crypto` + `Session`) |
| S-P0-2 | P0 | Cookie HttpOnly + SameSite=Lax; Secure em production | PASS |
| S-P0-3 | P0 | Isolamento tenant em todas as mutações/listagens de site/org | PASS (testes) |
| S-P0-4 | P0 | Senha Argon2id; erro de auth genérico | PASS |
| S-P1-1 | P1 | Autodeclaração ≠ verificado; sem selo/checagem de rede | PASS |
| S-P1-2 | P1 | Limite enforced com `SELECT … FOR UPDATE` na org | PASS |
| S-P1-3 | P1 | Sem segredos no repositório (`.env` ignorado) | PASS |
| S-P1-4 | P1 | Biblioteca de sessão: implementação própria mínima (padrão Lucia/oslo), sem OAuth | PASS — aceita SegInfo para sprint local |

**Veredito SegInfo:** APROVADO na mesma versão. Sem exploração ofensiva.

## Dívida técnica residual (não bloqueia aceite)

1. Cookie `ms_active_org` não amarra membership na leitura do cookie sozinho — páginas validam membership; endurecer middleware dedicado em sprint futura se necessário.
2. Rate limiting de login ausente (aceitável em local; necessário antes de exposição).
3. Idempotência do orquestrador handoff (operacional, paralelo — fora do produto).
4. Prisma 6 → avaliar major depois; Next já em 15.5.29 (patch CVE).

## Como reproduzir

```powershell
docker compose up -d
npm install
npx prisma migrate deploy
npx vitest run
npm run build
npm run dev
```
