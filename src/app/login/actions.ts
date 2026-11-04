"use server";

import { APIError } from "better-auth/api";
import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { z } from "zod";
import { auth } from "@/lib/auth";
import { adminHref } from "@/lib/admin-path";

const loginSchema = z.object({
  email: z.email(),
  password: z.string().min(1),
});

export type LoginState = { error?: string };

export async function login(_prev: LoginState, formData: FormData): Promise<LoginState> {
  const parsed = loginSchema.safeParse(Object.fromEntries(formData));
  if (!parsed.success) return { error: "Preencha e-mail e senha." };

  try {
    await auth.api.signInEmail({ body: parsed.data, headers: await headers() });
  } catch (err) {
    if (err instanceof APIError) return { error: "E-mail ou senha inválidos." };
    throw err;
  }
  redirect(adminHref());
}

export async function logout() {
  await auth.api.signOut({ headers: await headers() });
  redirect(adminHref("/login"));
}
