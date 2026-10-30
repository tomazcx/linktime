"use server";

import { and, eq, ne } from "drizzle-orm";
import { updateTag } from "next/cache";
import { db } from "@/db";
import { profile } from "@/db/schema";
import { requireProfile, revalidateProfile } from "@/lib/admin";
import { slugTag } from "@/lib/cache-tags";
import { formDataToObject, invalid, type FormState } from "@/lib/validation/form";
import { profileSchema, RESERVED_SLUGS } from "@/lib/validation/schemas";

export async function updateProfile(_prev: FormState, formData: FormData): Promise<FormState> {
  const current = await requireProfile();
  const parsed = profileSchema.safeParse(formDataToObject(formData));
  if (!parsed.success) return invalid(parsed.error);

  const { slug } = parsed.data;
  if (RESERVED_SLUGS.has(slug)) {
    return { ok: false, fieldErrors: { slug: ["Este endereço é reservado"] } };
  }
  const [taken] = await db
    .select({ id: profile.id })
    .from(profile)
    .where(and(eq(profile.slug, slug), ne(profile.id, current.id)));
  if (taken) return { ok: false, fieldErrors: { slug: ["Este endereço já está em uso"] } };

  await db.update(profile).set(parsed.data).where(eq(profile.id, current.id));

  revalidateProfile(current.id);
  if (slug !== current.slug) {
    updateTag(slugTag(current.slug));
    updateTag(slugTag(slug));
  }
  return { ok: true, message: "Perfil salvo." };
}
