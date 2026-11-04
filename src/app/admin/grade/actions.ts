"use server";

import { and, eq } from "drizzle-orm";
import { redirect } from "next/navigation";
import type { z } from "zod";
import { db } from "@/db";
import { classSlot, studio } from "@/db/schema";
import { requireProfile, revalidateProfile } from "@/lib/admin";
import { formDataToObject, invalid, type FormState } from "@/lib/validation/form";
import { classSlotSchema } from "@/lib/validation/schemas";
import { adminHref } from "@/lib/admin-path";

type ClassSlotInput = z.infer<typeof classSlotSchema>;

async function parseSlot(
  profileId: string,
  formData: FormData,
): Promise<{ error: FormState; data?: never } | { error?: never; data: ClassSlotInput }> {
  const parsed = classSlotSchema.safeParse(formDataToObject(formData));
  if (!parsed.success) return { error: invalid(parsed.error) };

  const [owned] = await db
    .select({ id: studio.id })
    .from(studio)
    .where(and(eq(studio.id, parsed.data.studioId), eq(studio.profileId, profileId)));
  if (!owned) {
    return { error: { ok: false, fieldErrors: { studioId: ["Escolha um estúdio"] } } };
  }
  return { data: parsed.data };
}

export async function createClassSlot(_prev: FormState, formData: FormData): Promise<FormState> {
  const profile = await requireProfile();
  const result = await parseSlot(profile.id, formData);
  if (result.error) return result.error;

  await db.insert(classSlot).values({ ...result.data, profileId: profile.id });
  revalidateProfile(profile.id);
  redirect(adminHref("/grade"));
}

export async function updateClassSlot(id: string, _prev: FormState, formData: FormData): Promise<FormState> {
  const profile = await requireProfile();
  const result = await parseSlot(profile.id, formData);
  if (result.error) return result.error;

  const updated = await db
    .update(classSlot)
    .set(result.data)
    .where(and(eq(classSlot.id, id), eq(classSlot.profileId, profile.id)))
    .returning({ id: classSlot.id });
  if (updated.length === 0) return { ok: false, message: "Aula não encontrada." };

  revalidateProfile(profile.id);
  redirect(adminHref("/grade"));
}

export async function toggleClassSlot(id: string, active: boolean) {
  const profile = await requireProfile();
  await db
    .update(classSlot)
    .set({ active })
    .where(and(eq(classSlot.id, id), eq(classSlot.profileId, profile.id)));
  revalidateProfile(profile.id);
}

export async function deleteClassSlot(id: string): Promise<{ message?: string }> {
  const profile = await requireProfile();
  await db.delete(classSlot).where(and(eq(classSlot.id, id), eq(classSlot.profileId, profile.id)));
  revalidateProfile(profile.id);
  redirect(adminHref("/grade"));
}
