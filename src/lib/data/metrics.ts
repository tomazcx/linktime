import "server-only";
import { and, eq, gte, inArray, sql } from "drizzle-orm";
import { db } from "@/db";
import { classException, classSlot, clickEvent, link } from "@/db/schema";
import { WEEKDAYS } from "@/lib/schedule/format";

export type MetricRow = { id: string; label: string; detail: string | null; last7: number; last30: number };

/** Cliques dos últimos 7 e 30 dias, por link e por aula. */
export async function getClickMetrics(profileId: string) {
  const counts = await db
    .select({
      targetType: clickEvent.targetType,
      targetId: clickEvent.targetId,
      last7: sql<number>`count(*) filter (where ${clickEvent.occurredAt} >= now() - interval '7 days')`.mapWith(
        Number,
      ),
      last30: sql<number>`count(*)`.mapWith(Number),
    })
    .from(clickEvent)
    .where(and(eq(clickEvent.profileId, profileId), gte(clickEvent.occurredAt, sql`now() - interval '30 days'`)))
    .groupBy(clickEvent.targetType, clickEvent.targetId);

  const countOf = (type: "LINK" | "CLASS", id: string) =>
    counts.find((c) => c.targetType === type && c.targetId === id) ?? { last7: 0, last30: 0 };

  const classIds = counts.filter((c) => c.targetType === "CLASS").map((c) => c.targetId);
  const [links, slots, extras] = await Promise.all([
    db.select().from(link).where(eq(link.profileId, profileId)),
    classIds.length ? db.select().from(classSlot).where(inArray(classSlot.id, classIds)) : [],
    classIds.length
      ? db
          .select()
          .from(classException)
          .where(and(inArray(classException.id, classIds), eq(classException.type, "EXTRA")))
      : [],
  ]);

  // Todos os links aparecem, inclusive os sem clique: também é informação.
  const linkRows: MetricRow[] = links.map((l) => ({
    id: l.id,
    label: l.label,
    detail: l.kind === "SOCIAL" ? "Ícone social" : l.highlighted ? "Destaque" : null,
    ...countOf("LINK", l.id),
  }));

  const classRows: MetricRow[] = classIds.map((id) => {
    const slot = slots.find((s) => s.id === id);
    const extra = extras.find((e) => e.id === id);
    const label = slot?.title ?? extra?.title ?? "Aula removida";
    const detail = slot
      ? `${WEEKDAYS[slot.weekday]} ${slot.startTime.slice(0, 5)}`
      : extra
        ? `Aula extra · ${extra.date.split("-").reverse().slice(0, 2).join("/")}`
        : null;
    return { id, label, detail, ...countOf("CLASS", id) };
  });

  const byLast30 = (a: MetricRow, b: MetricRow) => b.last30 - a.last30 || b.last7 - a.last7;
  const total = (rows: MetricRow[], key: "last7" | "last30") => rows.reduce((n, r) => n + r[key], 0);
  const all = [...linkRows, ...classRows];

  return {
    links: linkRows.sort(byLast30),
    classes: classRows.sort(byLast30),
    totals: { last7: total(all, "last7"), last30: total(all, "last30") },
  };
}
