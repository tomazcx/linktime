import "server-only";
import { betterAuth } from "better-auth";
import { drizzleAdapter } from "better-auth/adapters/drizzle";
import { nextCookies } from "better-auth/next-js";
import { db } from "@/db";
import * as schema from "@/db/schema";

const DAY = 60 * 60 * 24;

// Sem rota HTTP do Better Auth (/api/auth): login, sessão e logout passam só pelo
// servidor (auth.api), atrás do caminho secreto e do limite de tentativas.
// A Fase 5 (Google) vai precisar do callback OAuth e reabre só o necessário.
export const auth = betterAuth({
  database: drizzleAdapter(db, { provider: "pg", schema }),
  emailAndPassword: {
    enabled: true,
    // Usuário criado só a partir do .env (admin-sync); sem cadastro.
    disableSignUp: true,
    minPasswordLength: 12,
  },
  session: {
    // Sessão de uma semana, renovada a cada dia de uso; parada por 7 dias, expira.
    expiresIn: 7 * DAY,
    updateAge: DAY,
  },
  advanced: {
    // Cookie só por HTTPS em produção; httpOnly e SameSite=Lax já são o padrão.
    useSecureCookies: process.env.NODE_ENV === "production",
  },
  plugins: [nextCookies()],
});
