"use server";

import { and, eq, gte, isNull, lte, or } from "drizzle-orm";
import { redirect } from "next/navigation";
import type { z } from "zod";
import { db } from "@/db";
import { blackout, classException, classSlot, studio } from "@/db/schema";
import { requireProfile, revalidateProfile } from "@/lib/admin";
import { weekdayOf } from "@/lib/schedule/dates";
import { formDataToObject, invalid, type FormState } from "@/lib/validation/form";
import {
  cancelOccurrenceSchema,
  changeOccurrenceSchema,
  extraClassSchema,
  occurrenceRefSchema,
} from "@/lib/validation/schemas";
import { adminHref } from "@/lib/admin-path";

type OccurrenceRef = { slotId: string; date: string };

/** A aula fixa existe, é do perfil, está ativa e acontece nessa data. */
async function findOccurrenceSlot(profileId: string, ref: OccurrenceRef) {
  const parsed = occurrenceRefSchema.safeParse(ref);
  if (!parsed.success) return null;
  const [slot] = await db
    .select()
    .from(classSlot)
    .where(and(eq(classSlot.id, parsed.data.slotId), eq(classSlot.profileId, profileId)));
  if (!slot || !slot.active || slot.weekday !== weekdayOf(parsed.data.date)) return null;
  return slot;
}

async function ownsStudio(profileId: string, studioId: string) {
  const [s] = await db
    .select({ id: studio.id })
    .from(studio)
    .where(and(eq(studio.id, studioId), eq(studio.profileId, profileId)));
  return Boolean(s);
}

const emptyOverrides = {
  startTime: null,
  durationMin: null,
  title: null,
  studioId: null,
  notes: null,
  bookingUrlOverride: null,
};

async function upsertOccurrenceException(
  profileId: string,
  ref: OccurrenceRef,
  values: Partial<typeof classException.$inferInsert> & { type: "CANCELED" | "CHANGED" },
) {
  const row = { ...emptyOverrides, reason: null, ...values };
  await db
    .insert(classException)
    .values({ ...row, profileId, classSlotId: ref.slotId, date: ref.date })
    .onConflictDoUpdate({
      target: [classException.classSlotId, classException.date],
      set: row,
    });
}

export async function cancelOccurrence(
  ref: OccurrenceRef,
  _prev: FormState,
  formData: FormData,
): Promise<FormState> {
  const profile = await requireProfile();
  const slot = await findOccurrenceSlot(profile.id, ref);
  if (!slot) return { ok: false, message: "Aula não encontrada nesta data." };

  const parsed = cancelOccurrenceSchema.safeParse(formDataToObject(formData));
  if (!parsed.success) return invalid(parsed.error);

  await upsertOccurrenceException(profile.id, ref, { type: "CANCELED", reason: parsed.data.reason });
  revalidateProfile(profile.id);
  redirect(adminHref());
}

/** Guarda só o que difere da aula fixa; se nada difere, volta ao normal. */
export async function changeOccurrence(
  ref: OccurrenceRef,
  _prev: FormState,
  formData: FormData,
): Promise<FormState> {
  const profile = await requireProfile();
  const slot = await findOccurrenceSlot(profile.id, ref);
  if (!slot) return { ok: false, message: "Aula não encontrada nesta data." };

  const parsed = changeOccurrenceSchema.safeParse(formDataToObject(formData));
  if (!parsed.success) return invalid(parsed.error);
  if (!(await ownsStudio(profile.id, parsed.data.studioId))) {
    return { ok: false, fieldErrors: { studioId: ["Escolha um estúdio"] } };
  }

  const d = parsed.data;
  const overrides = {
    startTime: d.startTime !== slot.startTime.slice(0, 5) ? d.startTime : null,
    durationMin: d.durationMin !== slot.durationMin ? d.durationMin : null,
    title: d.title !== slot.title ? d.title : null,
    studioId: d.studioId !== slot.studioId ? d.studioId : null,
    notes: d.notes !== slot.notes ? d.notes : null,
    bookingUrlOverride: d.bookingUrlOverride !== slot.bookingUrlOverride ? d.bookingUrlOverride : null,
  };

  // Sem diferença, volta ao normal, a menos que férias escondam a aula: aí a
  // alteração (mesmo vazia) é o que a faz aparecer ("dar esta aula mesmo assim").
  const unchanged = Object.values(overrides).every((v) => v === null);
  if (unchanged && !(await isBlackedOut(profile.id, ref.date, d.studioId))) {
    await deleteOccurrenceException(profile.id, ref);
  } else {
    await upsertOccurrenceException(profile.id, ref, { type: "CHANGED", ...overrides });
  }
  revalidateProfile(profile.id);
  redirect(adminHref());
}

async function isBlackedOut(profileId: string, date: string, studioId: string) {
  const [hit] = await db
    .select({ id: blackout.id })
    .from(blackout)
    .where(
      and(
        eq(blackout.profileId, profileId),
        lte(blackout.startDate, date),
        gte(blackout.endDate, date),
        or(isNull(blackout.studioId), eq(blackout.studioId, studioId)),
      ),
    )
    .limit(1);
  return Boolean(hit);
}

async function deleteOccurrenceException(profileId: string, ref: OccurrenceRef) {
  await db
    .delete(classException)
    .where(
      and(
        eq(classException.profileId, profileId),
        eq(classException.classSlotId, ref.slotId),
        eq(classException.date, ref.date),
      ),
    );
}

/** Desfaz cancelamento ou alteração: a aula volta a seguir a grade fixa. */
export async function restoreOccurrence(ref: OccurrenceRef) {
  const profile = await requireProfile();
  const parsed = occurrenceRefSchema.safeParse(ref);
  if (!parsed.success) return;
  await deleteOccurrenceException(profile.id, parsed.data);
  revalidateProfile(profile.id);
}

type ExtraInput = z.infer<typeof extraClassSchema>;

async function parseExtra(
  profileId: string,
  formData: FormData,
): Promise<{ error: FormState; data?: never } | { error?: never; data: ExtraInput }> {
  const parsed = extraClassSchema.safeParse(formDataToObject(formData));
  if (!parsed.success) return { error: invalid(parsed.error) };
  if (!(await ownsStudio(profileId, parsed.data.studioId))) {
    return { error: { ok: false, fieldErrors: { studioId: ["Escolha um estúdio"] } } };
  }
  return { data: parsed.data };
}

export async function createExtraClass(_prev: FormState, formData: FormData): Promise<FormState> {
  const profile = await requireProfile();
  const result = await parseExtra(profile.id, formData);
  if (result.error) return result.error;

  await db.insert(classException).values({ ...result.data, type: "EXTRA", profileId: profile.id });
  revalidateProfile(profile.id);
  redirect(adminHref());
}

const extraWhere = (profileId: string, id: string) =>
  and(
    eq(classException.id, id),
    eq(classException.profileId, profileId),
    eq(classException.type, "EXTRA"),
    isNull(classException.classSlotId),
  );

export async function updateExtraClass(id: string, _prev: FormState, formData: FormData): Promise<FormState> {
  const profile = await requireProfile();
  const result = await parseExtra(profile.id, formData);
  if (result.error) return result.error;

  const updated = await db
    .update(classException)
    .set(result.data)
    .where(extraWhere(profile.id, id))
    .returning({ id: classException.id });
  if (updated.length === 0) return { ok: false, message: "Aula extra não encontrada." };

  revalidateProfile(profile.id);
  redirect(adminHref());
}

export async function deleteExtraClass(id: string): Promise<{ message?: string }> {
  const profile = await requireProfile();
  await db.delete(classException).where(extraWhere(profile.id, id));
  revalidateProfile(profile.id);
  redirect(adminHref());
}
