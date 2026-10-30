import "server-only";
import { and, asc, eq, gte, lte } from "drizzle-orm";
import { db } from "@/db";
import { blackout, classException, classSlot, studio } from "@/db/schema";
import { addDays, toLocalDate } from "@/lib/schedule/dates";
import { resolveSchedule } from "@/lib/schedule/resolve-schedule";

export const ADMIN_AGENDA_DAYS = 14;

/** Próximos dias como a professora precisa ver: inclusive o que as férias escondem. */
export async function getAdminAgenda(profile: { id: string; timezone: string }) {
  const now = new Date();
  const today = toLocalDate(now, profile.timezone);
  const lastDay = addDays(today, ADMIN_AGENDA_DAYS - 1);

  const [studios, slots, exceptions, blackouts] = await Promise.all([
    db.select().from(studio).where(eq(studio.profileId, profile.id)).orderBy(asc(studio.name)),
    db.select().from(classSlot).where(eq(classSlot.profileId, profile.id)),
    db
      .select()
      .from(classException)
      .where(
        and(
          eq(classException.profileId, profile.id),
          gte(classException.date, today),
          lte(classException.date, lastDay),
        ),
      ),
    db
      .select()
      .from(blackout)
      .where(and(eq(blackout.profileId, profile.id), gte(blackout.endDate, today))),
  ]);

  const schedule = resolveSchedule({
    studios,
    slots,
    exceptions,
    blackouts,
    now,
    days: ADMIN_AGENDA_DAYS,
    timezone: profile.timezone,
    includeBlackedOut: true,
  });

  const byDate = new Map(schedule.days.map((d) => [d.date, d.occurrences]));
  const days = Array.from({ length: ADMIN_AGENDA_DAYS }, (_, i) => {
    const date = addDays(today, i);
    return { date, occurrences: byDate.get(date) ?? [] };
  });

  return { today, days, blackouts: schedule.blackouts, studios };
}
