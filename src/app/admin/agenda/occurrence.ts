import "server-only";
import { and, asc, eq, gte, isNull, lte, or } from "drizzle-orm";
import { db } from "@/db";
import { blackout, classException, classSlot, studio } from "@/db/schema";
import { weekdayOf } from "@/lib/schedule/dates";
import { occurrenceRefSchema } from "@/lib/validation/schemas";

/** Ocorrência (aula fixa + data) do perfil, com os valores efetivos naquele dia. */
export async function loadOccurrence(
  profileId: string,
  searchParams: Record<string, string | string[] | undefined>,
) {
  const parsed = occurrenceRefSchema.safeParse({ slotId: searchParams.slot, date: searchParams.date });
  if (!parsed.success) return null;
  const { slotId, date } = parsed.data;

  const [[slot], [exception], studios] = await Promise.all([
    db
      .select()
      .from(classSlot)
      .where(and(eq(classSlot.id, slotId), eq(classSlot.profileId, profileId))),
    db
      .select()
      .from(classException)
      .where(and(eq(classException.classSlotId, slotId), eq(classException.date, date))),
    db
      .select({ id: studio.id, name: studio.name })
      .from(studio)
      .where(eq(studio.profileId, profileId))
      .orderBy(asc(studio.name)),
  ]);
  if (!slot || !slot.active || slot.weekday !== weekdayOf(date)) return null;

  const changed = exception?.type === "CHANGED" ? exception : null;
  const studioId = changed?.studioId ?? slot.studioId;
  const [blackedOutBy] = await db
    .select({ reason: blackout.reason })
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

  return {
    blackout: blackedOutBy ?? null,
    ref: { slotId, date },
    studios,
    effective: {
      title: changed?.title ?? slot.title,
      startTime: (changed?.startTime ?? slot.startTime).slice(0, 5),
      durationMin: changed?.durationMin ?? slot.durationMin,
      studioId,
      notes: changed?.notes ?? slot.notes,
      bookingUrlOverride: changed?.bookingUrlOverride ?? slot.bookingUrlOverride,
    },
  };
}
