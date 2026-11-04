"use server";

import { APIError } from "better-auth/api";
import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { z } from "zod";
import { adminHref } from "@/lib/admin-path";
import { auth } from "@/lib/auth";
import { hashIp, loginBlockedFor, recordLoginAttempt } from "@/lib/login-guard";
import { clientIp, formatWait } from "@/lib/login-limits";

const loginSchema = z.object({
  email: z.email().max(254).transform((e) => e.toLowerCase()),
  password: z.string().min(1).max(256),
});

export type LoginState = { error?: string };

/** Atraso com variação em toda falha: encarece força bruta e disfarça diferenças de tempo. */
const failureDelay = () => new Promise((r) => setTimeout(r, 600 + Math.random() * 600));

export async function login(_prev: LoginState, formData: FormData): Promise<LoginState> {
  const parsed = loginSchema.safeParse({ email: formData.get("email"), password: formData.get("password") });
  if (!parsed.success) return { error: "Preencha e-mail e senha." };
  const { email, password } = parsed.data;

  const requestHeaders = await headers();
  const ipHash = hashIp(clientIp(requestHeaders));

  const wait = await loginBlockedFor(ipHash, email);
  if (wait > 0) {
    console.warn(`[login] bloqueado ip=${ipHash.slice(0, 8)} conta=${email} por ${Math.ceil(wait / 1000)}s`);
    await failureDelay();
    return { error: `Muitas tentativas. Tente de novo em ${formatWait(wait)}.` };
  }

  try {
    await auth.api.signInEmail({ body: { email, password }, headers: requestHeaders });
  } catch (err) {
    if (!(err instanceof APIError)) throw err;
    await recordLoginAttempt(ipHash, email, false);
    console.warn(`[login] falha ip=${ipHash.slice(0, 8)} conta=${email}`);
    await failureDelay();
    return { error: "E-mail ou senha inválidos." };
  }

  await recordLoginAttempt(ipHash, email, true);
  redirect(adminHref());
}

export async function logout() {
  await auth.api.signOut({ headers: await headers() });
  redirect(adminHref("/login"));
}
