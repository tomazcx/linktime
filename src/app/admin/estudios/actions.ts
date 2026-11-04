"use server";

import { and, eq } from "drizzle-orm";
import { redirect } from "next/navigation";
import { db } from "@/db";
import { classSlot, studio } from "@/db/schema";
import { requireProfile, revalidateProfile } from "@/lib/admin";
import { formDataToObject, invalid, type FormState } from "@/lib/validation/form";
import { studioSchema } from "@/lib/validation/schemas";
import { adminHref } from "@/lib/admin-path";

export async function createStudio(_prev: FormState, formData: FormData): Promise<FormState> {
  const profile = await requireProfile();
  const parsed = studioSchema.safeParse(formDataToObject(formData));
  if (!parsed.success) return invalid(parsed.error);

  await db.insert(studio).values({ ...parsed.data, profileId: profile.id });
  revalidateProfile(profile.id);
  redirect(adminHref("/estudios"));
}

export async function updateStudio(id: string, _prev: FormState, formData: FormData): Promise<FormState> {
  const profile = await requireProfile();
  const parsed = studioSchema.safeParse(formDataToObject(formData));
  if (!parsed.success) return invalid(parsed.error);

  const updated = await db
    .update(studio)
    .set(parsed.data)
    .where(and(eq(studio.id, id), eq(studio.profileId, profile.id)))
    .returning({ id: studio.id });
  if (updated.length === 0) return { ok: false, message: "Estúdio não encontrado." };

  revalidateProfile(profile.id);
  redirect(adminHref("/estudios"));
}

export async function deleteStudio(id: string): Promise<{ message?: string }> {
  const profile = await requireProfile();

  const [inUse] = await db
    .select({ id: classSlot.id })
    .from(classSlot)
    .where(and(eq(classSlot.studioId, id), eq(classSlot.profileId, profile.id)))
    .limit(1);
  if (inUse) {
    return { message: "Este estúdio tem aulas na grade. Mova ou exclua as aulas antes." };
  }

  await db.delete(studio).where(and(eq(studio.id, id), eq(studio.profileId, profile.id)));
  revalidateProfile(profile.id);
  redirect(adminHref("/estudios"));
}
