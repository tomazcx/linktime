"use server";

import { and, eq } from "drizzle-orm";
import { redirect } from "next/navigation";
import type { z } from "zod";
import { db } from "@/db";
import { blackout, studio } from "@/db/schema";
import { requireProfile, revalidateProfile } from "@/lib/admin";
import { formDataToObject, invalid, type FormState } from "@/lib/validation/form";
import { blackoutSchema } from "@/lib/validation/schemas";
import { adminHref } from "@/lib/admin-path";

async function parseBlackout(
  profileId: string,
  formData: FormData,
): Promise<{ error: FormState; data?: never } | { error?: never; data: z.infer<typeof blackoutSchema> }> {
  const parsed = blackoutSchema.safeParse(formDataToObject(formData));
  if (!parsed.success) return { error: invalid(parsed.error) };
  if (parsed.data.studioId) {
    const [owned] = await db
      .select({ id: studio.id })
      .from(studio)
      .where(and(eq(studio.id, parsed.data.studioId), eq(studio.profileId, profileId)));
    if (!owned) return { error: { ok: false, fieldErrors: { studioId: ["Estúdio inválido"] } } };
  }
  return { data: parsed.data };
}

export async function createBlackout(_prev: FormState, formData: FormData): Promise<FormState> {
  const profile = await requireProfile();
  const result = await parseBlackout(profile.id, formData);
  if (result.error) return result.error;

  await db.insert(blackout).values({ ...result.data, profileId: profile.id });
  revalidateProfile(profile.id);
  redirect(adminHref("/ferias"));
}

export async function updateBlackout(id: string, _prev: FormState, formData: FormData): Promise<FormState> {
  const profile = await requireProfile();
  const result = await parseBlackout(profile.id, formData);
  if (result.error) return result.error;

  const updated = await db
    .update(blackout)
    .set(result.data)
    .where(and(eq(blackout.id, id), eq(blackout.profileId, profile.id)))
    .returning({ id: blackout.id });
  if (updated.length === 0) return { ok: false, message: "Período não encontrado." };

  revalidateProfile(profile.id);
  redirect(adminHref("/ferias"));
}

export async function deleteBlackout(id: string): Promise<{ message?: string }> {
  const profile = await requireProfile();
  await db.delete(blackout).where(and(eq(blackout.id, id), eq(blackout.profileId, profile.id)));
  revalidateProfile(profile.id);
  redirect(adminHref("/ferias"));
}
