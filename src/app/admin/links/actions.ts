"use server";

import { and, eq, inArray, max } from "drizzle-orm";
import { redirect } from "next/navigation";
import { z } from "zod";
import { db } from "@/db";
import { link } from "@/db/schema";
import { requireProfile, revalidateProfile } from "@/lib/admin";
import { zonedLocalToUtc } from "@/lib/schedule/dates";
import { formDataToObject, invalid, type FormState } from "@/lib/validation/form";
import { linkSchema } from "@/lib/validation/schemas";
import { adminHref } from "@/lib/admin-path";

function toRow(data: z.infer<typeof linkSchema>, timezone: string) {
  return {
    ...data,
    // destaque só faz sentido para botões
    highlighted: data.kind === "BUTTON" && data.highlighted,
    startsAt: data.startsAt ? zonedLocalToUtc(data.startsAt, timezone) : null,
    endsAt: data.endsAt ? zonedLocalToUtc(data.endsAt, timezone) : null,
  };
}

export async function createLink(_prev: FormState, formData: FormData): Promise<FormState> {
  const profile = await requireProfile();
  const parsed = linkSchema.safeParse(formDataToObject(formData));
  if (!parsed.success) return invalid(parsed.error);

  const [{ last }] = await db
    .select({ last: max(link.position) })
    .from(link)
    .where(eq(link.profileId, profile.id));
  await db.insert(link).values({
    ...toRow(parsed.data, profile.timezone),
    profileId: profile.id,
    position: (last ?? -1) + 1,
  });
  revalidateProfile(profile.id);
  redirect(adminHref("/links"));
}

export async function updateLink(id: string, _prev: FormState, formData: FormData): Promise<FormState> {
  const profile = await requireProfile();
  const parsed = linkSchema.safeParse(formDataToObject(formData));
  if (!parsed.success) return invalid(parsed.error);

  const updated = await db
    .update(link)
    .set(toRow(parsed.data, profile.timezone))
    .where(and(eq(link.id, id), eq(link.profileId, profile.id)))
    .returning({ id: link.id });
  if (updated.length === 0) return { ok: false, message: "Link não encontrado." };

  revalidateProfile(profile.id);
  redirect(adminHref("/links"));
}

export async function deleteLink(id: string): Promise<{ message?: string }> {
  const profile = await requireProfile();
  await db.delete(link).where(and(eq(link.id, id), eq(link.profileId, profile.id)));
  revalidateProfile(profile.id);
  redirect(adminHref("/links"));
}

const reorderSchema = z.array(z.uuid()).max(500);

/** Recebe todos os ids na nova ordem. */
export async function reorderLinks(ids: string[]): Promise<{ message?: string }> {
  const profile = await requireProfile();
  const parsed = reorderSchema.safeParse(ids);
  if (!parsed.success) return { message: "Ordem inválida." };

  await db.transaction(async (tx) => {
    const owned = await tx
      .select({ id: link.id })
      .from(link)
      .where(and(eq(link.profileId, profile.id), inArray(link.id, parsed.data)));
    const ownedIds = new Set(owned.map((l) => l.id));
    await Promise.all(
      parsed.data
        .filter((id) => ownedIds.has(id))
        .map((id, position) => tx.update(link).set({ position }).where(eq(link.id, id))),
    );
  });
  revalidateProfile(profile.id);
  return {};
}
