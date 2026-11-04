import { asc, eq } from "drizzle-orm";
import Link from "next/link";
import { Suspense } from "react";
import { PageHeader, PageLoading } from "@/components/admin/page-header";
import { buttonVariants } from "@/components/ui/button";
import { db } from "@/db";
import { classSlot, studio } from "@/db/schema";
import { requireProfile } from "@/lib/admin";
import { WEEKDAYS } from "@/lib/schedule/format";
import { cn } from "@/lib/utils";
import { ActiveToggle } from "./active-toggle";
import { adminHref } from "@/lib/admin-path";

const WEEKDAY_ORDER = [1, 2, 3, 4, 5, 6, 0];

export default function SchedulePage() {
  return (
    <>
      <PageHeader
        title="Grade fixa"
        description="Aulas que se repetem toda semana."
        action={{ href: adminHref("/grade/nova"), label: "Nova aula" }}
      />
      <Suspense fallback={<PageLoading />}>
        <SlotList />
      </Suspense>
    </>
  );
}

async function SlotList() {
  const profile = await requireProfile();
  const [studios, slots] = await Promise.all([
    db.select().from(studio).where(eq(studio.profileId, profile.id)),
    db
      .select()
      .from(classSlot)
      .where(eq(classSlot.profileId, profile.id))
      .orderBy(asc(classSlot.weekday), asc(classSlot.startTime)),
  ]);

  if (studios.length === 0) {
    return (
      <div className="flex flex-col items-start gap-3 rounded-lg border p-4 text-sm">
        <p>Antes de montar a grade, cadastre pelo menos um estúdio.</p>
        <Link href={adminHref("/estudios/novo")} className={buttonVariants({ variant: "outline" })}>
          Cadastrar estúdio
        </Link>
      </div>
    );
  }
  if (slots.length === 0) {
    return <p className="text-sm text-muted-foreground">Nenhuma aula na grade ainda.</p>;
  }

  const studioById = new Map(studios.map((s) => [s.id, s]));

  return (
    <div className="flex flex-col gap-6">
      {WEEKDAY_ORDER.map((weekday) => {
        const daySlots = slots.filter((s) => s.weekday === weekday);
        if (daySlots.length === 0) return null;
        return (
          <section key={weekday} className="flex flex-col gap-2">
            <h2 className="text-sm font-semibold uppercase tracking-wide text-muted-foreground">
              {WEEKDAYS[weekday]}
            </h2>
            <ul className="flex flex-col divide-y rounded-lg border">
              {daySlots.map((s) => {
                const st = studioById.get(s.studioId);
                return (
                  <li key={s.id} className={cn("flex items-center gap-3 p-4", !s.active && "opacity-50")}>
                    <Link href={adminHref(`/grade/${s.id}`)} className="flex min-w-0 flex-1 flex-col hover:underline">
                      <span className="font-medium tabular-nums">
                        {s.startTime.slice(0, 5)} · {s.title}
                      </span>
                      <span className="flex items-center gap-2 text-xs text-muted-foreground">
                        <span aria-hidden className="size-2 rounded-full" style={{ background: st?.color }} />
                        {st?.name} · {s.durationMin} min
                      </span>
                    </Link>
                    <ActiveToggle
                      id={s.id}
                      active={s.active}
                      label={`${WEEKDAYS[weekday]} ${s.startTime.slice(0, 5)} ${s.title}`}
                    />
                  </li>
                );
              })}
            </ul>
          </section>
        );
      })}
    </div>
  );
}
