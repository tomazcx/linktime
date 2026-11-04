# Linktime

Página estilo Linktree com grade de aulas. Veja o plano completo em [PLAN.md](PLAN.md).

## Desenvolvimento local

Requisitos: Node 22, Docker.

```bash
cp .env.example .env          # ajuste BETTER_AUTH_SECRET (openssl rand -base64 32), ADMIN_PATH (openssl rand -hex 16),
                              # ADMIN_EMAIL e ADMIN_PASSWORD (mín. 12 caracteres)
                              # foto de perfil: preencha as variáveis S3_* com as credenciais do bucket
docker compose up -d          # Postgres em localhost:5432
npm install
npm run db:migrate            # aplica migrations
npm run db:seed               # cria o perfil e o admin do .env (o servidor também faz isso ao subir)
npm run db:seed:demo          # opcional: estúdios, aulas e links de exemplo
npm run dev                   # página: http://localhost:3000/leminski_yoga · painel: /<ADMIN_PATH>
```

## Scripts

| Script | O que faz |
|---|---|
| `npm run dev` | Servidor de desenvolvimento |
| `npm run db:generate` | Gera migration a partir de `src/db/schema` |
| `npm run db:migrate` | Aplica migrations |
| `npm run db:seed` | Aplica perfil + credenciais do admin a partir do `.env` (também roda ao subir o servidor) |
| `npm run db:seed:demo` | Dados de exemplo (só se o perfil não tiver estúdios) |
| `npm run db:studio` | Drizzle Studio |
| `npm run typecheck` / `lint` / `test` | Checagens (as mesmas do CI) |

## Endereços

- Página pública: `/leminski_yoga` (fixo por enquanto; `/` redireciona para ele).
- Painel: `/<ADMIN_PATH>` e login em `/<ADMIN_PATH>/login`. O caminho vem só do `.env`, nunca do código. `/admin` e `/login` respondem 404.
- Credenciais: `ADMIN_EMAIL` e `ADMIN_PASSWORD`. Trocar no `.env` e reiniciar o servidor atualiza o login e encerra as sessões abertas.
