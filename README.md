# Linktime

Página estilo Linktree com grade de aulas. Veja o plano completo em [PLAN.md](PLAN.md).

## Desenvolvimento local

Requisitos: Node 22, Docker.

```bash
cp .env.example .env          # ajuste BETTER_AUTH_SECRET (openssl rand -base64 32) e a senha do seed
docker compose up -d          # Postgres em localhost:5432
npm install
npm run db:migrate            # aplica migrations
npm run db:seed               # cria o perfil e o usuário admin (idempotente)
npm run dev                   # http://localhost:3000/login
```

## Scripts

| Script | O que faz |
|---|---|
| `npm run dev` | Servidor de desenvolvimento |
| `npm run db:generate` | Gera migration a partir de `src/db/schema` |
| `npm run db:migrate` | Aplica migrations |
| `npm run db:seed` | Cria/atualiza perfil + admin a partir do `.env` |
| `npm run db:studio` | Drizzle Studio |
| `npm run typecheck` / `lint` / `test` | Checagens (as mesmas do CI) |
