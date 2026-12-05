# Monitoramento - Sites (SPRINT-001 — Fundação)

Base local do SaaS: conta, organização, sessão e gestão de sites autorizados (sem monitoramento de rede).

## Stack

- Next.js 15 (App Router) + TypeScript
- Prisma + PostgreSQL 16
- Docker Compose (somente banco)
- Sessão opaca em cookie HttpOnly, hash SHA-256 no Postgres
- Senhas com Argon2id (`@node-rs/argon2`)

## Pré-requisitos

- Node.js 20+
- Docker Desktop / Docker Compose
- npm

## Subir o ambiente

```powershell
# 1) Banco
docker compose up -d
# Postgres local na porta 5433 (evita conflito com outros Postgres na 5432)

# 2) Dependências e schema
copy .env.example .env   # se ainda não existir .env
npm install
npx prisma migrate dev --name init
npm run db:generate

# 3) App
npm run dev
```

Abra http://localhost:3000

## Testes

```powershell
# Unitários (hostname/sessão/senha) — não precisam do banco
npx vitest run src

# Integração (isolamento/limite) — requer Postgres no ar e migrate aplicada
npx vitest run tests
```

## Fluxo manual rápido (QA)

1. Cadastro → criar organização → adicionar até 3 sites.
2. Quarto site ativo deve mostrar: “Você atingiu o limite de sites ativos desta organização.”
3. Desativar um site (confirmação) → liberar vaga → reativar.
4. Em outra conta/org, o mesmo hostname pode ser cadastrado; IDs da org A não funcionam para o usuário B.
5. Logout invalida a sessão; rotas `/organizacao` e `/org/...` exigem sessão.

## Segurança (SegInfo — superfície desta sprint)

| Controle | Implementação |
|---|---|
| Sessão | Token opaco aleatório no cookie `ms_session`; só o hash SHA-256 fica no banco |
| Cookie | `HttpOnly`, `SameSite=Lax`, `Secure` em production, `Path=/` |
| Senha | Argon2id; erro de login genérico |
| Tenant | Membership checada no servidor em list/create/update/deactivate/reactivate |
| Domínio | Autodeclaração persistida; `authorizationVerified=false`; sem checagens de rede |
| Segredos | `.env` fora do git; `.env.example` sem credenciais de produção |

## Fora de escopo (SPRINT-001)

Verificações HTTP/DNS/TLS, agendamento, alertas, OAuth, pagamentos, deploy/produção, gasto cloud.
