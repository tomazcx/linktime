import "server-only";
import { and, eq } from "drizzle-orm";
import { db } from "@/db";
import { classException, classSlot, link, studio } from "@/db/schema";
import type { ClickTarget } from "@/lib/clicks";
import { weekdayOf } from "@/lib/schedule/dates";

export type ClickDestination = {
  profileId: string;
  targetType: "LINK" | "CLASS";
  targetId: string;
  url: string;
};

/**
 * Para onde o clique vai, sempre a partir do banco — a URL de destino nunca vem
 * da requisição, então /r/... não vira redirecionador aberto.
 */
export async function resolveClickDestination(target: ClickTarget): Promise<ClickDestination | null> {
  if (target.kind === "link") {
    const [l] = await db.select().from(link).where(and(eq(link.id, target.id), eq(link.active, true)));
    return l ? { profileId: l.profileId, targetType: "LINK", targetId: l.id, url: l.url } : null;
  }

  if (target.kind === "extra") {
    const [row] = await db
      .select({ extra: classException, studioBookingUrl: studio.bookingUrl })
      .from(classException)
      .innerJoin(studio, eq(studio.id, classException.studioId))
      .where(and(eq(classException.id, target.id), eq(classException.type, "EXTRA")));
    if (!row) return null;
    return {
      profileId: row.extra.profileId,
      targetType: "CLASS",
      targetId: row.extra.id,
      url: row.extra.bookingUrlOverride ?? row.studioBookingUrl,
    };
  }

  const [slot] = await db.select().from(classSlot).where(eq(classSlot.id, target.id));
  if (!slot || weekdayOf(target.date) !== slot.weekday) return null;
  const [exception] = await db
    .select()
    .from(classException)
    .where(and(eq(classException.classSlotId, slot.id), eq(classException.date, target.date)));
  const changed = exception?.type === "CHANGED" ? exception : null;
  const [s] = await db
    .select({ bookingUrl: studio.bookingUrl })
    .from(studio)
    .where(eq(studio.id, changed?.studioId ?? slot.studioId));
  if (!s) return null;

  return {
    profileId: slot.profileId,
    targetType: "CLASS",
    targetId: slot.id,
    url: changed?.bookingUrlOverride ?? slot.bookingUrlOverride ?? s.bookingUrl,
  };
}
