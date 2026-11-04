import "server-only";
import { and, asc, eq, gte, lte } from "drizzle-orm";
import { cacheLife, cacheTag } from "next/cache";
import { db } from "@/db";
import { blackout, classException, classSlot, link, profile, studio } from "@/db/schema";
import { profileTag, slugTag } from "@/lib/cache-tags";
import { groupVisibleLinks } from "@/lib/links";
import { addDays, toLocalDate, zonedLocalToUtc } from "@/lib/schedule/dates";
import { resolveSchedule } from "@/lib/schedule/resolve-schedule";
import { parseTheme } from "@/lib/theme";

export const PUBLIC_SCHEDULE_DAYS = 7;

/**
 * Tudo que a página pública precisa, já resolvido. Fica em cache até:
 * - um save no admin (tag do perfil), ou
 * - a próxima meia-noite no fuso do perfil / 1h, o que vier antes, para "Hoje"
 *   e links agendados não envelhecerem.
 */
export async function getPublicPage(slug: string) {
  "use cache";
  cacheTag(slugTag(slug));

  const [p] = await db.select().from(profile).where(eq(profile.slug, slug));
  if (!p) {
    cacheLife("hours");
    return null;
  }
  cacheTag(profileTag(p.id));

  const now = new Date();
  const today = toLocalDate(now, p.timezone);
  const lastDay = addDays(today, PUBLIC_SCHEDULE_DAYS - 1);

  const [studios, slots, exceptions, blackouts, links] = await Promise.all([
    db.select().from(studio).where(eq(studio.profileId, p.id)).orderBy(asc(studio.name)),
    db.select().from(classSlot).where(eq(classSlot.profileId, p.id)),
    db
      .select()
      .from(classException)
      .where(
        and(
          eq(classException.profileId, p.id),
          gte(classException.date, today),
          lte(classException.date, lastDay),
        ),
      ),
    db
      .select()
      .from(blackout)
      .where(and(eq(blackout.profileId, p.id), gte(blackout.endDate, today))),
    db.select().from(link).where(eq(link.profileId, p.id)),
  ]);

  const schedule = resolveSchedule({
    studios,
    slots,
    exceptions,
    blackouts,
    now,
    days: PUBLIC_SCHEDULE_DAYS,
    timezone: p.timezone,
  });

  const nextMidnight = zonedLocalToUtc(`${addDays(today, 1)}T00:00`, p.timezone);
  const secondsToMidnight = Math.max(60, Math.ceil((nextMidnight.getTime() - now.getTime()) / 1000));
  cacheLife({ stale: 60, revalidate: Math.min(3600, secondsToMidnight), expire: 86400 });

  return {
    profile: {
      id: p.id,
      slug: p.slug,
      displayName: p.displayName,
      bio: p.bio,
      avatarUrl: p.avatarUrl,
      theme: parseTheme(p.theme),
    },
    today,
    studios: studios.map(({ id, name, color }) => ({ id, name, color })),
    schedule,
    links: groupVisibleLinks(links, now),
  };
}

export type PublicPage = NonNullable<Awaited<ReturnType<typeof getPublicPage>>>;
