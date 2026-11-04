"use server";

import { eq } from "drizzle-orm";
import { db } from "@/db";
import { profile } from "@/db/schema";
import { requireProfile, revalidateProfile } from "@/lib/admin";
import { formDataToObject, invalid, type FormState } from "@/lib/validation/form";
import { profileSchema } from "@/lib/validation/schemas";

export async function updateProfile(_prev: FormState, formData: FormData): Promise<FormState> {
  const current = await requireProfile();
  const parsed = profileSchema.safeParse(formDataToObject(formData));
  if (!parsed.success) return invalid(parsed.error);

  await db.update(profile).set(parsed.data).where(eq(profile.id, current.id));
  revalidateProfile(current.id);
  return { ok: true, message: "Perfil salvo." };
}
