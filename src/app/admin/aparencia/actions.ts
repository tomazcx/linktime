"use server";

import { eq } from "drizzle-orm";
import { db } from "@/db";
import { profile } from "@/db/schema";
import { requireProfile, revalidateProfile } from "@/lib/admin";
import { themeSchema } from "@/lib/theme";

export async function saveTheme(theme: unknown): Promise<{ ok: boolean; message: string }> {
  const current = await requireProfile();
  const parsed = themeSchema.safeParse(theme);
  if (!parsed.success) return { ok: false, message: "Tema inválido. Recarregue a página e tente de novo." };

  await db.update(profile).set({ theme: parsed.data }).where(eq(profile.id, current.id));
  revalidateProfile(current.id);
  return { ok: true, message: "Aparência salva. Sua página já está atualizada." };
}
